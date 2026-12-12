'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Delete, Loader2, Lock } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { formatNaira } from '@/lib/format';
import { Avatar, STROKE, StepHeader, contactLine, isBankist } from './shared';

export type PasscodeResult = { ok: true } | { ok: false; message: string; locked?: boolean };

/** "Review transfer": check everything, then confirm with the passcode. */
export default function ReviewStep({
  to,
  amount,
  fee,
  note,
  fromLabel,
  onBack,
  checkPasscode,
  onConfirmed,
}: {
  to: Contact;
  amount: number;
  fee: number;
  note: string;
  fromLabel: string;
  onBack: () => void;
  checkPasscode: (pin: string) => Promise<PasscodeResult>;
  onConfirmed: () => void;
}) {
  const [askPin, setAskPin] = useState(false);
  const total = amount + fee;

  return (
    <div className="tw-slide-in mx-auto flex min-h-screen max-w-[28rem] flex-col px-4 pb-6 lg:max-w-[32rem]">
      <StepHeader title="Review transfer" onBack={onBack} center />

      <section className="mt-3 rounded-2xl border border-line bg-card p-6 text-center">
        <div className="flex justify-center">
          <Avatar name={to.name} size="lg" />
        </div>
        <p className="mt-3 text-body-md text-ink-muted">Sending to</p>
        <p className="font-heading text-headline-sm text-ink">{to.name}</p>
        <p className="text-body-md tabular-nums text-ink-muted">{contactLine(to)}</p>
        <div className="my-5 h-px bg-line" />
        <p className="font-heading text-display-lg-mobile tabular-nums text-ink">{formatNaira(amount)}</p>
      </section>

      <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card px-5">
        <Row label="From" value={fromLabel} />
        <Row
          label="Transfer fee"
          value={fee === 0 ? `${formatNaira(0)} (Free)` : formatNaira(fee)}
          valueClass={fee === 0 ? 'text-teal' : undefined}
        />
        <Row label="Arrival" value={isBankist(to) ? 'Instant' : 'Within minutes'} />
        {note && <Row label="Note" value={note} plain />}
        <Row label="Total" value={formatNaira(total)} strong />
      </dl>

      <div className="flex-1" />

      <button
        type="button"
        onClick={() => setAskPin(true)}
        className="mt-8 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-petrol text-label-lg text-white outline-none transition hover:bg-primary active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      >
        <Lock size={18} strokeWidth={STROKE} />
        Send {formatNaira(amount)}
      </button>
      <p className="mt-3 text-center text-body-sm text-ink-muted">Protected by your Bankist passcode</p>

      {askPin && (
        <PasscodeSheet
          onClose={() => setAskPin(false)}
          check={checkPasscode}
          onSuccess={() => {
            setAskPin(false);
            onConfirmed();
          }}
        />
      )}
    </div>
  );
}

function Row({
  label,
  value,
  strong = false,
  plain = false,
  valueClass,
}: {
  label: string;
  value: string;
  strong?: boolean;
  plain?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex min-h-[56px] items-center justify-between gap-4 py-2">
      <dt className={strong ? 'text-label-lg text-ink' : 'text-body-lg text-ink-muted'}>{label}</dt>
      <dd
        className={`text-right tabular-nums ${strong ? 'font-heading text-headline-sm text-ink' : plain ? 'text-body-lg text-ink' : 'text-label-lg text-ink'} ${valueClass ?? ''}`}
      >
        {value}
      </dd>
    </div>
  );
}

/** Bottom sheet: enter the 4-digit passcode to approve the transfer. */
function PasscodeSheet({
  onClose,
  check,
  onSuccess,
}: {
  onClose: () => void;
  check: (pin: string) => Promise<PasscodeResult>;
  onSuccess: () => void;
}) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = useCallback(
    async (value: string) => {
      setBusy(true);
      const result = await check(value);
      setBusy(false);
      if (result.ok) return onSuccess();
      setPin('');
      setError(result.message);
      setLocked(!!result.locked);
      setShake(s => s + 1);
    },
    [check, onSuccess],
  );

  const press = useCallback(
    (d: string) => {
      if (busy || locked || pin.length >= 4) return;
      const next = pin + d;
      setPin(next);
      setError('');
      if (next.length === 4) setTimeout(() => submit(next), 120);
    },
    [busy, locked, pin, submit],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') setPin(p => p.slice(0, -1));
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Enter your passcode">
      <button type="button" aria-label="Cancel" onClick={onClose} className="tw-scrim absolute inset-0 bg-ink/40" />
      <div className="tw-sheet relative w-full max-w-[28rem] rounded-t-[28px] bg-card px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line" />
        <h2 className="text-center font-heading text-headline-sm text-ink">Enter your passcode</h2>
        <p className="mt-1 text-center text-body-md text-ink-muted">To approve this transfer</p>

        <div key={shake} className={`mt-5 flex justify-center gap-4 ${shake ? 'tw-shake' : ''}`} aria-hidden="true">
          {[0, 1, 2, 3].map(i => (
            <span
              key={`${i}-${i < pin.length}`}
              className={`h-4 w-4 rounded-full border-[1.5px] ${
                error && pin.length === 0 ? 'border-danger bg-danger' : i < pin.length ? 'tw-dot border-petrol bg-petrol' : 'border-outline'
              }`}
            />
          ))}
        </div>
        <p role="alert" className={`mt-3 flex min-h-5 items-center justify-center gap-1.5 text-body-md text-danger ${error ? '' : 'invisible'}`}>
          <AlertCircle size={16} strokeWidth={STROKE} />
          {error || ' '}
        </p>
        {busy && (
          <p className="flex items-center justify-center gap-2 text-body-md text-ink-muted">
            <Loader2 size={16} strokeWidth={STROKE} className="animate-spin" /> Checking…
          </p>
        )}

        <div className="mx-auto mt-3 grid max-w-[18rem] grid-cols-3 gap-x-6 gap-y-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <Key key={d} label={d} onPress={() => press(d)} disabled={busy || locked} />
          ))}
          <span />
          <Key label="0" onPress={() => press('0')} disabled={busy || locked} />
          <button
            type="button"
            aria-label="Delete last digit"
            onClick={() => setPin(p => p.slice(0, -1))}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Delete size={24} strokeWidth={STROKE} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Key({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-low font-heading text-headline-sm text-ink outline-none transition hover:bg-surface-container active:scale-90 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-teal"
    >
      {label}
    </button>
  );
}
