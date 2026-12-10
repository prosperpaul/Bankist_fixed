'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import { formatTimer } from '@/lib/format';
import SettingsRow from './SettingsRow';
import CloseAccountConfirm from './CloseAccountConfirm';
import PinPadOverlay from '@/components/transfer/PinPadOverlay';

interface SettingsPageProps {
  currentAccount: Account;
  timer: number;
  onBack: () => void;
  onCloseAccount: (data: { username: string; pin: number }) => void;
  onNotification: (message: string) => void;
  onOpenProfile: () => void;
  onOpenSecurity: () => void;
  onOpenNotifications: () => void;
  onOpenPrivacy: () => void;
  onOpenLimits: () => void;
  onOpenLinkedAccounts: () => void;
}

function getTier(balance: number): { label: string; bg: string; text: string } {
  if (balance > 10000) {
    return {
      label: 'PREMIUM',
      bg: 'bg-secondary-container',
      text: 'text-on-secondary-container',
    };
  }
  if (balance > 1000) {
    return {
      label: 'STANDARD',
      bg: 'bg-primary-container/10',
      text: 'text-primary-container',
    };
  }
  return {
    label: 'BASIC',
    bg: 'bg-surface-container-high',
    text: 'text-on-surface-variant',
  };
}

export default function SettingsPage({
  currentAccount,
  timer,
  onBack,
  onCloseAccount,
  onNotification,
  onOpenProfile,
  onOpenSecurity,
  onOpenNotifications,
  onOpenPrivacy,
  onOpenLimits,
  onOpenLinkedAccounts,
}: SettingsPageProps) {
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showPin, setShowPin] = useState(false);

  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const tier = getTier(currentAccount.balance);

  const handlePinSuccess = () => {
    setShowPin(false);
    onCloseAccount({
      username: currentAccount.username,
      pin: currentAccount.pin,
    });
  };

  const comingSoon = (label: string) => () =>
    onNotification(`${label} · design coming soon.`);

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      {/* TopAppBar */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 h-16 w-full bg-white shadow-sm border-b border-slate-200">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="font-h2 text-h2 tracking-tight text-slate-900">Settings</h1>
        </div>
        <div className="font-label-md text-label-md text-slate-500 bg-surface-container-low px-3 py-1.5 rounded-full border border-outline-variant">
          {formatTimer(timer)}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-margin py-xl">
        {/* Profile Header */}
        <section className="bg-white rounded-xl p-lg shadow-sm border border-slate-100 flex items-center gap-lg mb-xl">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-full border-4 border-secondary-container p-1">
              <div className="h-full w-full rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-2xl">
                {initials}
              </div>
            </div>
            <button
              type="button"
              onClick={comingSoon('Edit avatar')}
              className="absolute bottom-0 right-0 h-6 w-6 bg-secondary text-white rounded-full flex items-center justify-center border-2 border-white"
              aria-label="Edit avatar"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                edit
              </span>
            </button>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-h1 text-h1 text-primary truncate">{currentAccount.owner}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span
                className={`${tier.bg} ${tier.text} px-3 py-1 rounded-full font-label-md text-label-md`}
              >
                {tier.label}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Member since 2024
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="active:scale-95 transition-transform p-2 rounded-lg hover:bg-slate-50"
            aria-label="View profile"
          >
            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
          </button>
        </section>

        {/* Account Management */}
        <div className="space-y-sm">
          <h3 className="font-label-md text-label-md text-on-surface-variant px-sm mb-base uppercase tracking-widest">
            Account Management
          </h3>
          <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100">
            <SettingsRow
              icon="person"
              title="Profile"
              description="Personal data, avatar, name"
              onClick={onOpenProfile}
            />
            <hr className="border-slate-100 mx-lg" />
            <SettingsRow
              icon="shield"
              title="Security"
              description="Change PIN, 2FA, Devices"
              onClick={onOpenSecurity}
            />
            <hr className="border-slate-100 mx-lg" />
            <SettingsRow
              icon="settings_suggest"
              title="Preferences"
              description="Language, currency, theme"
              onClick={comingSoon('Preferences')}
            />
          </div>

          <h3 className="font-label-md text-label-md text-on-surface-variant px-sm pt-lg mb-base uppercase tracking-widest">
            Financial &amp; Data
          </h3>
          <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100">
            <SettingsRow
              icon="notifications"
              title="Notifications"
              description="Channel toggles and alerts"
              onClick={onOpenNotifications}
            />
            <hr className="border-slate-100 mx-lg" />
            <SettingsRow
              icon="link"
              title="Linked Accounts"
              description="External bank connections"
              onClick={onOpenLinkedAccounts}
            />
            <hr className="border-slate-100 mx-lg" />
            <SettingsRow
              icon="speed"
              title="Limits"
              description="Per-card, per-day spending"
              onClick={onOpenLimits}
            />
            <hr className="border-slate-100 mx-lg" />
            <SettingsRow
              icon="lock"
              title="Privacy"
              description="Data download, account access"
              onClick={onOpenPrivacy}
            />
          </div>

          {/* Danger Zone */}
          <h3 className="font-label-md text-label-md text-error px-sm pt-lg mb-base uppercase tracking-widest">
            Danger Zone
          </h3>
          <div className="bg-error-container/20 rounded-xl border border-error/20 p-lg">
            <p className="font-body-sm text-body-sm text-on-error-container mb-md">
              Permanently close your Bankist account and delete all associated data. This
              action cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setShowCloseConfirm(true)}
              className="w-full bg-error text-white font-label-md text-label-md py-md rounded-lg active:scale-95 transition-all shadow-md uppercase tracking-widest"
            >
              Close Account
            </button>
          </div>
        </div>

        {/* Version footer */}
        <div className="mt-2xl text-center">
          <p className="font-label-md text-label-md text-slate-400">BANKIST v2.4.1 (609)</p>
          <p className="font-body-sm text-body-sm text-slate-400 mt-1">
            Regulated by the Central Bank of Europe
          </p>
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center h-20 px-2 bg-white/80 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium tracking-wide">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium tracking-wide">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">account_balance_wallet</span>
          <span className="text-[11px] font-medium tracking-wide">Wealth</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">credit_card</span>
          <span className="text-[11px] font-medium tracking-wide">Cards</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-900 font-bold active:scale-90 transition-transform duration-150">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            settings
          </span>
          <span className="text-[11px] font-medium tracking-wide">Settings</span>
        </button>
      </nav>

      <CloseAccountConfirm
        open={showCloseConfirm}
        ownerName={currentAccount.owner.split(' ')[0]}
        onCancel={() => setShowCloseConfirm(false)}
        onContinue={() => {
          setShowCloseConfirm(false);
          setShowPin(true);
        }}
      />

      <PinPadOverlay
        open={showPin}
        title="Confirm Closure"
        subtitle="Enter your PIN to permanently close this account."
        expectedPin={currentAccount.pin}
        onCancel={() => setShowPin(false)}
        onSuccess={handlePinSuccess}
        onError={onNotification}
      />
    </div>
  );
}
