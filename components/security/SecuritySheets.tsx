'use client';

import { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Laptop, MessageSquareText, Smartphone, KeyRound } from 'lucide-react';

import type { Account } from '@/lib/types';
import { formatNaira } from '@/lib/format';
import { weakPinReason } from '@/lib/pinRules';
import { Sheet } from '@/components/ui/Sheet';
import PinPad from '@/components/ui/PinPad';

const STROKE = 1.75;
const primaryButton =
  'flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50';

// ---------------------------------------------------------------- 2FA

export type TwoFactor = { sms: boolean; app: boolean };

export function twoFactorLabel(t: TwoFactor) {
  if (t.sms && t.app) return 'SMS & app';
  if (t.sms) return 'SMS';
  if (t.app) return 'App';
  return 'Off';
}

export function TwoFactorSheet({
  current,
  onClose,
  onSave,
}: {
  current: TwoFactor;
  onClose: () => void;
  onSave: (next: TwoFactor) => void;
}) {
  const [value, setValue] = useState(current);
  const off = !value.sms && !value.app;
  const options = [
    { key: 'sms' as const, icon: MessageSquareText, label: 'Text message', hint: 'A code sent to +234 ••• ••• 4821' },
    { key: 'app' as const, icon: KeyRound, label: 'Authenticator app', hint: 'Google Authenticator, Authy and similar' },
  ];

  return (
    <Sheet label="Two-factor authentication" onClose={onClose}>
      <p className="mb-4 text-body-md text-ink-muted">
        When you sign in on a new device, we&apos;ll also ask for a code from one of these.
      </p>
      <ul className="space-y-2">
        {options.map(o => {
          const on = value[o.key];
          const Icon = o.icon;
          return (
            <li key={o.key}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setValue(v => ({ ...v, [o.key]: !v[o.key] }))}
                className={`flex min-h-[64px] w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
                  on ? 'border-teal bg-secondary-container/30' : 'border-line hover:bg-surface-container-low'
                }`}
              >
                <Icon size={22} strokeWidth={STROKE} className="shrink-0 text-teal" />
                <span className="flex-1">
                  <span className="block text-body-lg text-ink">{o.label}</span>
                  <span className="block text-body-sm text-ink-muted">{o.hint}</span>
                </span>
                <span
                  aria-hidden
                  className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${
                    on ? 'border-teal bg-teal text-white' : 'border-outline'
                  }`}
                >
                  {on && <Check size={16} strokeWidth={2.5} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {off && (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-body-sm text-ink">
          <AlertTriangle size={16} strokeWidth={STROKE} className="mt-0.5 shrink-0 text-warning" />
          With two-factor off, anyone who learns your passcode can sign in.
        </p>
      )}
      <button type="button" onClick={() => onSave(value)} className={`${primaryButton} mt-5`}>
        {off ? 'Turn off two-factor' : 'Save'}
      </button>
    </Sheet>
  );
}

// ---------------------------------------------------------------- Change PIN

type PinStep = 'current' | 'new' | 'confirm' | 'done';

export function ChangePinSheet({
  account,
  onClose,
  onChanged,
}: {
  account: Account;
  onClose: () => void;
  /** Called with the new passcode once it's saved. */
  onChanged: (pin: string) => void;
}) {
  const [step, setStep] = useState<PinStep>('current');
  const [pin, setPin] = useState('');
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  const [shake, setShake] = useState(0);
  // Demo accounts keep their passcode in the browser; real ones on the server.
  const isDemo = !!account.pin;

  const fail = (message: string) => {
    setPin('');
    setError(message);
    setShake(s => s + 1);
  };

  const checkCurrent = async (value: string) => {
    if (isDemo) {
      if (value === String(account.pin).padStart(4, '0')) return true;
      fail("That passcode doesn't match.");
      return false;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: value }),
      });
      const data = await res.json().catch(() => null);
      if (data?.ok) return true;
      if (data?.locked) {
        setLocked(true);
        fail('Too many tries. Wait 5 minutes and try again.');
      } else if (data?.attemptsLeft !== undefined) fail(`That passcode doesn't match. ${data.attemptsLeft} left.`);
      else fail("We couldn't check your passcode. Try again.");
      return false;
    } catch {
      fail('No connection. Try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (newPin: string) => {
    if (isDemo) return true;
    setBusy(true);
    try {
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPin: current, newPin }),
      });
      const data = await res.json().catch(() => null);
      if (data?.ok) return true;
      fail(data?.error ?? "We couldn't change your passcode. Try again.");
      return false;
    } catch {
      fail('No connection. Try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const complete = async (value: string) => {
    if (step === 'current') {
      if (!(await checkCurrent(value))) return;
      setCurrent(value);
      setPin('');
      setStep('new');
    } else if (step === 'new') {
      const weak = value === current ? 'Choose a passcode you haven’t used before' : weakPinReason(value);
      if (weak) return fail(weak);
      setFresh(value);
      setPin('');
      setStep('confirm');
    } else if (step === 'confirm') {
      if (value !== fresh) {
        setStep('new');
        setFresh('');
        return fail("Those didn't match. Choose your new passcode again.");
      }
      if (!(await save(value))) return;
      setStep('done');
      onChanged(value);
    }
  };

  const copy: Record<Exclude<PinStep, 'done'>, { title: string; hint: string }> = {
    current: { title: 'Enter your current passcode', hint: 'Step 1 of 3' },
    new: { title: 'Choose a new passcode', hint: 'Step 2 of 3 · avoid 1234 or 1111' },
    confirm: { title: 'Enter it again', hint: 'Step 3 of 3' },
  };

  return (
    <Sheet label="Change transaction PIN" onClose={onClose}>
      {step === 'done' ? (
        <div className="flex flex-col items-center py-4 text-center">
          <CheckCircle2 size={48} strokeWidth={1.5} className="tw-toast text-money-in" />
          <p className="mt-3 font-heading text-headline-sm text-ink">Passcode changed</p>
          <p className="mt-1 text-body-md text-ink-muted">Use your new passcode to sign in and approve transfers.</p>
          <button type="button" onClick={onClose} className={`${primaryButton} mt-6`}>
            Done
          </button>
        </div>
      ) : (
        <div key={step} className="tw-slide-in">
          <p className="text-center text-label-md text-ink-muted">{copy[step].hint}</p>
          <p className="mb-5 mt-1 text-center font-heading text-headline-sm text-ink">{copy[step].title}</p>
          <PinPad
            value={pin}
            onChange={v => {
              setPin(v);
              if (v) setError('');
            }}
            onComplete={complete}
            error={error}
            busy={busy}
            disabled={locked}
            shakeKey={shake}
          />
        </div>
      )}
    </Sheet>
  );
}

// ---------------------------------------------------------------- Devices

export type Device = { id: string; name: string; detail: string; current?: boolean };

/** A readable name for the browser this page is open in. */
export function thisDeviceName() {
  if (typeof navigator === 'undefined') return 'This browser';
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
  return os ? `${browser} on ${os}` : browser;
}

export function DevicesSheet({
  devices,
  onClose,
  onSignOut,
}: {
  devices: Device[];
  onClose: () => void;
  onSignOut: (id: string) => void;
}) {
  return (
    <Sheet label="Active devices & sessions" onClose={onClose}>
      <p className="mb-4 text-body-md text-ink-muted">Signed in to your Bankist account now. Don&apos;t recognise one? Sign it out.</p>
      <ul className="space-y-2">
        {devices.map(d => {
          const Icon = /iPhone|Android|Pixel|Galaxy/.test(d.name) ? Smartphone : Laptop;
          return (
            <li key={d.id} className="tw-enter flex min-h-[64px] items-center gap-4 rounded-2xl border border-line px-4 py-3">
              <Icon size={22} strokeWidth={STROKE} className="shrink-0 text-teal" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-lg text-ink">{d.name}</span>
                <span className="block text-body-sm text-ink-muted">{d.detail}</span>
              </span>
              {d.current ? (
                <span className="rounded-full bg-secondary-container px-3 py-1 text-label-sm text-on-secondary-fixed-variant">This device</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSignOut(d.id)}
                  className="min-h-[44px] rounded-full px-3 text-label-lg text-danger outline-none hover:bg-danger/5 focus-visible:ring-2 focus-visible:ring-danger"
                >
                  Sign out
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

// ---------------------------------------------------------------- Currency

export function CurrencySheet({ onClose }: { onClose: () => void }) {
  const list = [
    { code: 'NGN', name: 'Nigerian naira', symbol: '₦', ready: true },
    { code: 'USD', name: 'US dollar', symbol: '$', ready: false },
    { code: 'GBP', name: 'British pound', symbol: '£', ready: false },
    { code: 'EUR', name: 'Euro', symbol: '€', ready: false },
  ];
  return (
    <Sheet label="Primary currency" onClose={onClose}>
      <p className="mb-4 text-body-md text-ink-muted">Balances and spending are shown in this currency.</p>
      <ul className="space-y-2" role="radiogroup" aria-label="Primary currency">
        {list.map(c => (
          <li key={c.code}>
            <button
              type="button"
              role="radio"
              aria-checked={c.code === 'NGN'}
              disabled={!c.ready}
              onClick={onClose}
              className={`flex min-h-[60px] w-full items-center gap-4 rounded-2xl border px-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-not-allowed ${
                c.code === 'NGN' ? 'border-teal bg-secondary-container/30' : 'border-line'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container font-heading text-headline-sm text-ink">
                {c.symbol}
              </span>
              <span className={`flex-1 ${c.ready ? '' : 'opacity-50'}`}>
                <span className="block text-body-lg text-ink">{c.code}</span>
                <span className="block text-body-sm text-ink-muted">{c.name}</span>
              </span>
              {c.ready ? (
                <Check size={20} strokeWidth={2.25} className="text-teal" />
              ) : (
                <span className="text-label-sm text-ink-muted">Coming soon</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

// ---------------------------------------------------------------- Close account

export function CloseAccountSheet({
  account,
  onClose,
  onMoveMoney,
  onConfirm,
}: {
  account: Account;
  onClose: () => void;
  onMoveMoney: () => void;
  onConfirm: () => void;
}) {
  const [typed, setTyped] = useState('');
  const hasMoney = account.balance > 0;

  return (
    <Sheet label="Close your Bankist account" onClose={onClose}>
      <ul className="space-y-2 text-body-md text-ink">
        <li className="flex gap-2">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-muted" />
          Your cards stop working straight away.
        </li>
        <li className="flex gap-2">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-muted" />
          Scheduled payments and savings goals are cancelled.
        </li>
        <li className="flex gap-2">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-muted" />
          You can still download statements for 6 years.
        </li>
      </ul>

      {hasMoney ? (
        <>
          <p className="mt-5 flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-3 text-body-md text-ink">
            <AlertTriangle size={18} strokeWidth={STROKE} className="mt-0.5 shrink-0 text-warning" />
            <span>
              You still have <strong className="font-semibold">{formatNaira(account.balance)}</strong>. Move it to another account before
              closing.
            </span>
          </p>
          <button type="button" onClick={onMoveMoney} className={`${primaryButton} mt-5`}>
            Move my money
          </button>
        </>
      ) : (
        <>
          <label className="mt-5 block">
            <span className="mb-2 block text-label-md text-ink-muted">Type CLOSE to confirm</span>
            <input
              value={typed}
              onChange={e => setTyped(e.target.value)}
              autoCapitalize="characters"
              className="min-h-[52px] w-full rounded-lg border border-line bg-card px-4 text-body-lg text-ink outline-none focus:border-danger focus:ring-2 focus:ring-danger/20"
            />
          </label>
          <button
            type="button"
            disabled={typed.trim().toUpperCase() !== 'CLOSE'}
            onClick={onConfirm}
            className="mt-5 min-h-[52px] w-full rounded-full bg-danger text-label-lg text-white outline-none transition hover:bg-danger/90 focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-40"
          >
            Close account
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onClose}
        className="mt-2 min-h-[48px] w-full rounded-full text-label-lg text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
      >
        Keep my account
      </button>
    </Sheet>
  );
}
