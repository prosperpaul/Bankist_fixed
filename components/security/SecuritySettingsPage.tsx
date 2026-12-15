'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Gauge, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';

import type { Account } from '@/lib/types';
import type { NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import { Group, Row, SwitchRow } from '@/components/ui/SettingsList';
import {
  ChangePinSheet,
  CloseAccountSheet,
  CurrencySheet,
  DevicesSheet,
  TwoFactorSheet,
  twoFactorLabel,
} from './SecuritySheets';
import { useSecurityPrefs } from './useSecurityPrefs';

const STROKE = 1.75;
export type SheetName = '2fa' | 'pin' | 'devices' | 'currency' | 'close';


export default function SecuritySettingsPage({
  currentAccount,
  focus,
  onBack,
  onNavigate,
  onPinChanged,
  onCloseAccount,
  initialSheet = null,
}: {
  currentAccount: Account;
  /** Scroll to this section on open (from "App preferences"). */
  focus?: 'preferences';
  onBack: () => void;
  onNavigate: (target: NavTarget) => void;
  onPinChanged: (pin: string) => void;
  onCloseAccount: () => void;
  /** Open with this sheet showing (used by the preview page). */
  initialSheet?: SheetName | null;
}) {
  const { toast, show, clear } = useToast();
  const [sheet, setSheet] = useState<SheetName | null>(initialSheet);
  const user = currentAccount.username;

  const prefs = useSecurityPrefs(user, show);
  const { biometric, twoFactor, devices } = prefs;
  const twoFactorOn = twoFactor.sms || twoFactor.app;
  const protectedFully = twoFactorOn && biometric;

  useEffect(() => {
    if (focus) document.getElementById(focus)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focus]);

  return (
    <div className="min-h-screen bg-canvas pb-12">
      <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="relative mx-auto flex h-16 max-w-[28rem] items-center justify-center px-4 lg:max-w-[40rem]">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
          >
            <ArrowLeft size={22} strokeWidth={STROKE} />
          </button>
          <h1 className="font-heading text-headline-sm text-ink">Security & settings</h1>
        </div>
      </header>

      <main className="mx-auto max-w-[28rem] space-y-6 px-4 pt-4 lg:max-w-[40rem]">
        {/* Status banner: changes as the switches below change */}
        <div
          role="status"
          className={`tw-enter flex items-center gap-4 rounded-2xl border p-4 transition-colors duration-300 ${
            protectedFully ? 'border-teal/30 bg-secondary-container/50' : 'border-warning/40 bg-warning/10'
          }`}
        >
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              protectedFully ? 'bg-secondary-fixed-dim/60 text-petrol' : 'bg-warning/20 text-ink'
            }`}
          >
            {protectedFully ? <ShieldCheck size={24} strokeWidth={STROKE} /> : <ShieldAlert size={24} strokeWidth={STROKE} />}
          </span>
          <span>
            <span className="block font-heading text-headline-sm text-ink">
              {protectedFully ? 'Your account is protected' : 'Your account could be safer'}
            </span>
            <span className="block text-body-md text-ink-muted">
              {protectedFully
                ? '2FA and biometric login are on'
                : !twoFactorOn
                  ? 'Turn on two-factor authentication'
                  : 'Turn on biometric login'}
            </span>
          </span>
        </div>

        <Group title="Authentication" delay={40}>
          <SwitchRow
            label="Biometric login"
            hint="Face ID or fingerprint on this device"
            checked={biometric}
            onChange={prefs.setBiometric}
          />
          <Row label="Two-factor authentication" value={twoFactorLabel(twoFactor)} onClick={() => setSheet('2fa')} />
          <Row label="Change transaction PIN" onClick={() => setSheet('pin')} />
          <Row
            label="Active devices & sessions"
            badge={{ text: `${devices.length} ${devices.length === 1 ? 'device' : 'devices'}`, tone: 'neutral' }}
            onClick={() => setSheet('devices')}
          />
        </Group>

        <Group title="Preferences" id="preferences" delay={80}>
          <Row label="Primary currency" value="NGN (₦)" onClick={() => setSheet('currency')} />
          <SwitchRow label="Push notifications" checked={prefs.push} onChange={prefs.togglePush} />
          <SwitchRow
            label="Hide balances on launch"
            hint="Tap the eye on Home to show them"
            checked={prefs.hidden}
            onChange={prefs.setHidden}
          />
        </Group>

        <Group title="Limits & privacy" delay={120}>
          <Row icon={Gauge} label="Transaction limits" onClick={() => onNavigate('limits')} />
          <Row icon={Lock} label="Privacy & data" onClick={() => onNavigate('privacy')} />
        </Group>

        <div className="tw-enter text-center" style={{ animationDelay: '160ms' }}>
          <button
            type="button"
            onClick={() => setSheet('close')}
            className="min-h-[48px] rounded-full px-5 text-label-lg text-danger outline-none hover:bg-danger/5 focus-visible:ring-2 focus-visible:ring-danger"
          >
            Close Bankist account
          </button>
        </div>
      </main>

      {sheet === '2fa' && (
        <TwoFactorSheet
          current={twoFactor}
          onClose={() => setSheet(null)}
          onSave={next => {
            prefs.saveTwoFactor(next);
            setSheet(null);
          }}
        />
      )}
      {sheet === 'pin' && (
        <ChangePinSheet account={currentAccount} onClose={() => setSheet(null)} onChanged={onPinChanged} />
      )}
      {sheet === 'devices' && (
        <DevicesSheet
          devices={devices}
          onClose={() => setSheet(null)}
          onSignOut={prefs.signOutDevice}
        />
      )}
      {sheet === 'currency' && <CurrencySheet onClose={() => setSheet(null)} />}
      {sheet === 'close' && (
        <CloseAccountSheet
          account={currentAccount}
          onClose={() => setSheet(null)}
          onMoveMoney={() => onNavigate('transfer')}
          onConfirm={() => {
            setSheet(null);
            onCloseAccount();
          }}
        />
      )}

      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
