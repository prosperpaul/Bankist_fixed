'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';

interface PasskeysPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

type Step = 'intro' | 'prompt' | 'success';

export default function PasskeysPage({
  currentAccount,
  onBack,
  onNotification,
}: PasskeysPageProps) {
  const [step, setStep] = useState<Step>('intro');
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-4 h-16 bg-white shadow-sm border-b border-slate-100">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-primary-container">
              arrow_back
            </span>
          </button>
          <h1 className="font-semibold text-lg tracking-tight text-primary-container">
            Security Settings
          </h1>
        </div>
        <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center font-semibold text-xs border border-outline-variant">
          {initials}
        </div>
      </header>

      {step === 'intro' && (
        <main className="pt-24 pb-32 px-4 max-w-lg mx-auto w-full">
          <div className="flex flex-col items-center text-center space-y-8">
            {/* Hero */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div className="absolute inset-0 bg-secondary-container/20 rounded-full animate-pulse" />
              <div className="relative w-32 h-32 bg-white rounded-3xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] flex items-center justify-center border border-slate-50">
                <div className="flex flex-col items-center">
                  <span
                    className="material-symbols-outlined text-6xl text-secondary"
                  >
                    passkey
                  </span>
                  <div className="absolute -bottom-2 -right-2 w-14 h-14 bg-primary-container text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      verified_user
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-h1 text-h1 text-primary-container">
                Secure your account with Passkeys
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xs mx-auto">
                Bankist now supports passkeys for a safer, faster, and simpler way to sign in.
              </p>
            </div>

            <div className="w-full grid grid-cols-1 gap-4 text-left">
              {[
                {
                  icon: 'no_accounts',
                  title: 'No more passwords',
                  desc: 'Say goodbye to complex codes and forgotten passwords forever.',
                },
                {
                  icon: 'fingerprint',
                  title: 'Fast biometric login',
                  desc: 'Access your account instantly using Face ID, Touch ID, or device PIN.',
                },
                {
                  icon: 'sync',
                  title: 'Securely synced across devices',
                  desc: 'Your passkeys stay with you via your secure cloud ecosystem.',
                },
              ].map(f => (
                <div
                  key={f.title}
                  className="p-5 bg-white rounded-xl shadow-sm border border-slate-100 flex items-start gap-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-secondary-container/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-secondary">{f.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-financial-data text-financial-data text-primary-container">
                      {f.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {f.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full pt-4 space-y-4">
              <button
                type="button"
                onClick={() => setStep('prompt')}
                className="w-full py-4 px-6 bg-primary-container text-white font-semibold rounded-xl shadow-md active:scale-[0.98] transition-transform duration-150 flex items-center justify-center gap-2"
              >
                <span>Create passkey</span>
                <span className="material-symbols-outlined text-xl">key</span>
              </button>
              <button
                type="button"
                onClick={() => onNotification('Passkeys documentation · coming soon.')}
                className="w-full py-4 px-6 bg-transparent text-primary-container font-medium rounded-xl hover:bg-slate-100 transition-colors"
              >
                Learn more about passkeys
              </button>
            </div>
          </div>
        </main>
      )}

      {step === 'prompt' && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in with a passkey?"
        >
          <div className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden shadow-[0_20px_48px_rgba(0,0,0,0.2)] border border-white/20">
            <div className="px-8 pt-10 pb-8 text-center">
              <div className="mb-8 relative flex justify-center">
                <div className="w-20 h-20 bg-secondary-container/20 rounded-3xl flex items-center justify-center text-secondary relative z-10">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 48 }}
                  >
                    face
                  </span>
                </div>
                <div className="absolute inset-0 bg-secondary-container blur-3xl opacity-20" />
              </div>
              <h2 className="font-bold text-xl text-primary-container mb-3">
                Sign in with a passkey?
              </h2>
              <p className="text-[15px] leading-relaxed text-on-surface-variant px-2">
                A passkey for{' '}
                <span className="font-semibold text-primary-container">
                  &quot;bankist.com&quot;
                </span>{' '}
                will be saved to your device keychain.
              </p>
            </div>

            <div className="flex flex-col border-t border-slate-200/50">
              <button
                type="button"
                onClick={() => setStep('success')}
                className="w-full py-4 text-[#007AFF] font-semibold text-lg active:bg-slate-100 transition-colors border-b border-slate-200/50"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={() => setStep('intro')}
                className="w-full py-4 text-[#007AFF] font-normal text-lg active:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'success' && (
        <main className="pt-24 pb-32 px-margin max-w-7xl mx-auto min-h-screen flex flex-col items-center">
          <div className="mb-xl flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-secondary-container flex items-center justify-center mb-md shadow-lg">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h2 className="font-h1 text-h1 text-primary-container mb-sm">Passkey created!</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md">
              You can now use this passkey to sign in to Bankist on any of your trusted
              devices.
            </p>
          </div>

          <div className="w-full max-w-md bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
            <div className="flex items-center gap-md mb-lg">
              <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary">passkey</span>
              </div>
              <div>
                <h3 className="font-h3 text-h3 text-primary-container">Passkey details</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Stored on your keychain
                </p>
              </div>
            </div>
            <div className="space-y-md">
              <div className="flex justify-between items-center py-sm border-b border-slate-100">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase">
                  Name
                </span>
                <span className="font-financial-data text-financial-data text-primary-container">
                  This device
                </span>
              </div>
              <div className="flex justify-between items-center py-sm border-b border-slate-100">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase">
                  Added
                </span>
                <span className="font-financial-data text-financial-data text-primary-container">
                  Today
                </span>
              </div>
              <div className="flex justify-between items-center py-sm">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase">
                  Method
                </span>
                <div className="flex items-center gap-xs">
                  <span
                    className="material-symbols-outlined text-secondary"
                    style={{ fontSize: 18 }}
                  >
                    face
                  </span>
                  <span className="font-financial-data text-financial-data text-primary-container">
                    Face ID
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2xl w-full max-w-md">
            <button
              type="button"
              onClick={onBack}
              className="w-full bg-primary-container text-white h-14 rounded-xl font-h3 text-h3 shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150"
            >
              Done
            </button>
            <p className="text-center mt-md font-body-sm text-body-sm text-on-surface-variant">
              Want to manage your passkeys?{' '}
              <button
                type="button"
                onClick={onBack}
                className="text-secondary font-semibold hover:underline"
              >
                Security settings
              </button>
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
