'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';

interface SecurityPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
  onOpenPasskeys: () => void;
}

interface ActiveSession {
  id: string;
  title: string;
  detail: string;
  current: boolean;
}

const sessions: ActiveSession[] = [
  {
    id: 's-1',
    title: 'Login from iPhone 15 Pro',
    detail: 'Today, 10:42 AM · 192.168.1.1',
    current: true,
  },
  {
    id: 's-2',
    title: 'Login from web browser',
    detail: 'Apr 22, 08:15 PM · 82.44.112.5',
    current: false,
  },
  {
    id: 's-3',
    title: 'Password changed',
    detail: 'Apr 20, 11:20 AM · London, UK',
    current: false,
  },
];

export default function SecurityPage({
  onBack,
  onNotification,
  onOpenPasskeys,
}: SecurityPageProps) {
  const [faceId, setFaceId] = useState(true);
  const [touchId, setTouchId] = useState(false);

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  return (
    <div className="bg-background text-on-surface min-h-screen pb-28 antialiased">
      {/* TopAppBar */}
      <header className="bg-white shadow-sm border-b border-slate-100 fixed top-0 left-0 w-full z-60 flex items-center px-4 h-16">
        <div className="flex items-center w-full max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="active:scale-95 transition-transform duration-150 hover:bg-slate-50 p-2 -ml-2 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg tracking-tight text-slate-900 ml-2">Security</h1>
          <button
            onClick={comingSoon('Help')}
            className="ml-auto active:scale-95 transition-transform duration-150 hover:bg-slate-50 p-2 rounded-full"
            aria-label="Help"
          >
            <span className="material-symbols-outlined text-slate-900">help_outline</span>
          </button>
        </div>
      </header>

      <main className="pt-20 px-4 pb-12 max-w-3xl mx-auto space-y-6">
        {/* Account Protection Hero */}
        <section className="relative overflow-hidden bg-primary-container rounded-2xl p-6 shadow-xl border border-white/10">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-secondary-container/20 rounded-full blur-3xl" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="bg-secondary-container rounded-full p-3 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                verified_user
              </span>
            </div>
            <div>
              <h2 className="font-h2 text-h2 text-white">Your account is secure</h2>
              <p className="font-body-sm text-body-sm text-on-primary-container">
                Protection level: High · Updated today
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full w-[92%] bg-secondary-container rounded-full" />
            </div>
            <span className="font-label-md text-label-md text-secondary-container uppercase">
              92%
            </span>
          </div>
        </section>

        {/* PIN + Biometrics bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-secondary-container/40 rounded-full flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-secondary">dialpad</span>
              </div>
              <h3 className="font-h3 text-h3 text-primary-container mb-1">PIN management</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
                Change your 4-digit security PIN regularly.
              </p>
            </div>
            <button
              type="button"
              onClick={comingSoon('Update PIN')}
              className="w-full py-3 bg-primary-container text-white rounded-xl font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
            >
              Update PIN
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 space-y-4">
            <div className="w-10 h-10 bg-secondary-container/40 rounded-full flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-secondary">fingerprint</span>
            </div>
            <h3 className="font-h3 text-h3 text-primary-container">Biometrics</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-body-md text-body-md text-on-surface">Face ID login</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={faceId}
                  onClick={() => setFaceId(v => !v)}
                  className={
                    'w-11 h-6 rounded-full relative transition-colors shrink-0 ' +
                    (faceId ? 'bg-secondary' : 'bg-slate-200')
                  }
                >
                  <span
                    className={
                      'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
                      (faceId ? 'left-[22px]' : 'left-0.5')
                    }
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body-md text-body-md text-on-surface">Touch ID fallback</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={touchId}
                  onClick={() => setTouchId(v => !v)}
                  className={
                    'w-11 h-6 rounded-full relative transition-colors shrink-0 ' +
                    (touchId ? 'bg-secondary' : 'bg-slate-200')
                  }
                >
                  <span
                    className={
                      'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
                      (touchId ? 'left-[22px]' : 'left-0.5')
                    }
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2FA */}
        <section className="bg-white rounded-2xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
          <div className="flex items-start justify-between mb-6 gap-md">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-primary-container text-white rounded-xl flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">shield_lock</span>
              </div>
              <div>
                <h3 className="font-h3 text-h3 text-primary-container">
                  Two-factor authentication
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Add an extra layer of security to your logins.
                </p>
              </div>
            </div>
            <span className="bg-secondary-container/20 text-on-secondary-container text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shrink-0">
              Active
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="p-4 border border-slate-100 rounded-xl flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary-container">sms</span>
                <div>
                  <p className="font-body-md text-body-md font-semibold text-primary-container">
                    SMS messaging
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    +1 (•••) •••-5582
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-secondary">check_circle</span>
            </div>

            <button
              type="button"
              onClick={comingSoon('Authenticator app')}
              className="p-4 border border-slate-100 rounded-xl flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary-container">apps</span>
                <div>
                  <p className="font-body-md text-body-md font-semibold text-primary-container">
                    Authenticator app
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Google Authenticator, Authy
                  </p>
                </div>
              </div>
              <span className="text-primary-container font-semibold text-sm">Set up</span>
            </button>
          </div>
        </section>

        {/* Passkeys */}
        <section className="bg-white rounded-2xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 flex items-center justify-between overflow-hidden relative gap-md">
          <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-secondary-container/10 to-transparent pointer-events-none" />
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary-container">key</span>
            </div>
            <div>
              <h3 className="font-h3 text-h3 text-primary-container">Passkeys</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Passwordless login with your device
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPasskeys}
            className="bg-secondary-fixed text-on-secondary-fixed px-4 py-2 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity shrink-0 relative z-10"
          >
            Add
          </button>
        </section>

        {/* Trusted devices */}
        <section className="space-y-4">
          <h3 className="font-h3 text-h3 text-primary-container px-2">Trusted devices</h3>
          <div className="space-y-2">
            <button
              type="button"
              onClick={comingSoon('Device details')}
              className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-slate-100 text-left"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-lg shrink-0">
                <span className="material-symbols-outlined text-slate-500">smartphone</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-financial-data text-financial-data text-primary-container">
                    iPhone 15 Pro
                  </h4>
                  <span className="text-[10px] bg-secondary-container/30 text-on-secondary-container px-2 rounded-full font-bold">
                    CURRENT
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  London, UK · Online
                </p>
              </div>
              <span className="material-symbols-outlined text-slate-300">chevron_right</span>
            </button>

            <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-slate-100">
              <div className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-lg shrink-0">
                <span className="material-symbols-outlined text-slate-500">laptop_mac</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-financial-data text-financial-data text-primary-container">
                  MacBook Pro 14&quot;
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  London, UK · 2 days ago
                </p>
              </div>
              <button
                type="button"
                onClick={comingSoon('Remove device')}
                className="text-error font-semibold text-sm px-3 py-1 hover:bg-error-container/20 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </section>

        {/* Active sessions */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-h3 text-h3 text-primary-container">Active sessions</h3>
            <button
              type="button"
              onClick={comingSoon('All sessions')}
              className="text-primary-container font-semibold text-sm"
            >
              View all
            </button>
          </div>
          <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
            {sessions.map(s => (
              <div key={s.id} className="relative">
                <div
                  className={
                    'absolute -left-[20px] top-1 w-3 h-3 rounded-full ring-4 ring-background ' +
                    (s.current ? 'bg-secondary' : 'bg-slate-300')
                  }
                />
                <div className="flex flex-col">
                  <span className="font-financial-data text-financial-data text-primary-container">
                    {s.title}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                    {s.detail}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Warning */}
        <div className="bg-error-container/20 border border-error-container p-4 rounded-2xl flex gap-3">
          <span
            className="material-symbols-outlined text-error shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            warning
          </span>
          <p className="font-body-sm text-body-sm text-on-error-container">
            Unrecognized activity? Log out of all other sessions immediately and change your PIN.
          </p>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-2 bg-white border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] z-50 md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-transform active:scale-90 duration-200"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-medium tracking-wide">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-transform active:scale-90 duration-200">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[10px] font-medium tracking-wide">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container bg-secondary-fixed/20 rounded-xl px-3 py-1 active:scale-90 transition-transform duration-200">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            security
          </span>
          <span className="text-[10px] font-medium tracking-wide">Security</span>
        </button>
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-transform active:scale-90 duration-200"
        >
          <span className="material-symbols-outlined">settings</span>
          <span className="text-[10px] font-medium tracking-wide">Settings</span>
        </button>
      </nav>
    </div>
  );
}
