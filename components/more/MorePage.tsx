'use client';

import { useState } from 'react';
import {
  Bell,
  FileText,
  Gift,
  HelpCircle,
  Landmark,
  LogOut,
  PiggyBank,
  Shield,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  UserRound,
  Wallet,
} from 'lucide-react';

import type { Account } from '@/lib/types';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import { Group, Row } from '@/components/ui/SettingsList';
import { useIsDesktop } from '@/lib/useIsDesktop';
import MoreDesktop from './MoreDesktop';
import { REFERRAL_BONUS, ReferSheet, StatementsSheet } from './MoreSheets';

const STROKE = 1.75;

export default function MorePage({
  currentAccount,
  timer = 300,
  onNavigate,
  onPinChanged,
}: {
  currentAccount: Account;
  timer?: number;
  onNavigate: (target: NavTarget) => void;
  /** After the passcode is changed from the desktop Security card. */
  onPinChanged?: (pin: string) => void;
}) {
  const desktop = useIsDesktop();
  const { toast, show, clear } = useToast();
  const [sheet, setSheet] = useState<'statements' | 'refer' | null>(null);
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const mins = Math.floor(timer / 60);
  const secs = String(timer % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-canvas pb-28 lg:pb-12 lg:pl-64">
      <AppHeader ownerName={currentAccount.owner} title="More" onBell={() => show('You have no new notifications')} onNavigate={onNavigate} />

      {desktop ? (
        <MoreDesktop currentAccount={currentAccount} timer={timer} onNavigate={onNavigate} onPinChanged={onPinChanged} show={show} />
      ) : (
      <main className="mx-auto max-w-[28rem] space-y-6 px-4 pt-4">
        {/* Profile */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="tw-enter flex w-full items-center gap-4 rounded-2xl border border-line bg-card p-5 text-left outline-none transition hover:border-teal/40 focus-visible:ring-2 focus-visible:ring-teal active:scale-[0.99]"
        >
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-petrol font-heading text-headline-sm text-white">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-headline-sm text-ink">{currentAccount.owner}</span>
            <span className="block text-body-md text-ink-muted">@{currentAccount.username}</span>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-label-sm text-on-secondary-fixed-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
              Tier 3 · Verified
            </span>
          </span>
        </button>

        <Group title="Account" delay={40}>
          <Row icon={UserRound} label="Personal details" onClick={() => onNavigate('profile')} />
          <Row icon={FileText} label="Statements & documents" onClick={() => setSheet('statements')} />
          <Row icon={Landmark} label="Linked bank accounts" onClick={() => onNavigate('linked-accounts')} />
        </Group>

        <Group title="Products" delay={80}>
          <Row icon={Wallet} label="Loans" onClick={() => onNavigate('loans')} />
          <Row icon={PiggyBank} label="Savings goals" onClick={() => onNavigate('goals')} />
          <Row icon={TrendingUp} label="Investments" onClick={() => onNavigate('investments')} />
          <Row icon={Sparkles} label="Rewards" onClick={() => onNavigate('rewards')} />
        </Group>

        <Group title="Security & preferences" delay={120}>
          <Row icon={Shield} label="Security & privacy" onClick={() => onNavigate('security')} />
          <Row icon={Bell} label="Notification settings" onClick={() => onNavigate('notification-settings')} />
          <Row icon={SlidersHorizontal} label="App preferences" onClick={() => onNavigate('preferences')} />
        </Group>

        <Group title="Support" delay={160}>
          <Row icon={HelpCircle} label="Help & support" onClick={() => onNavigate('support')} />
          <Row
            icon={Gift}
            label="Refer a friend"
            badge={{ text: `Earn ₦${REFERRAL_BONUS.toLocaleString('en-NG')}`, tone: 'saffron' }}
            onClick={() => setSheet('refer')}
          />
        </Group>

        <div className="tw-enter space-y-3 pb-2" style={{ animationDelay: '200ms' }}>
          <button
            type="button"
            onClick={() => onNavigate('logout')}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full border border-line bg-card text-label-lg text-danger outline-none transition hover:border-danger/40 hover:bg-danger/5 focus-visible:ring-2 focus-visible:ring-danger"
          >
            <LogOut size={18} strokeWidth={STROKE} />
            Log out
          </button>
          <p className="text-center text-body-sm text-ink-muted">
            For your safety you&apos;ll be signed out in{' '}
            <span className="tabular-nums text-ink">
              {mins}:{secs}
            </span>
            .
          </p>
        </div>
      </main>
      )}

      {sheet === 'statements' && (
        <StatementsSheet
          account={currentAccount}
          onClose={() => setSheet(null)}
          onDone={message => {
            setSheet(null);
            show(message);
          }}
        />
      )}
      {sheet === 'refer' && <ReferSheet account={currentAccount} onClose={() => setSheet(null)} onToast={show} />}

      <AppNav active="more" ownerName={currentAccount.owner} timer={timer} onNavigate={onNavigate} />
      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
