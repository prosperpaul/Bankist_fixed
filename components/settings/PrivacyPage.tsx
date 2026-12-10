'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';

interface PrivacyPageProps {
  currentAccount: Account;
  onBack: () => void;
  onCloseAccount: (data: { username: string; pin: number }) => void;
  onNotification: (msg: string) => void;
}

export default function PrivacyPage({
  currentAccount,
  onBack,
  onCloseAccount,
  onNotification,
}: PrivacyPageProps) {
  const [analytics, setAnalytics] = useState(true);
  const [partners, setPartners] = useState(false);

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  const handleClose = () => {
    onCloseAccount({
      username: currentAccount.username,
      pin: currentAccount.pin,
    });
  };

  const Toggle = ({
    checked,
    onChange,
    label,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={
        'w-11 h-6 rounded-full relative transition-colors shrink-0 ' +
        (checked ? 'bg-secondary' : 'bg-slate-200')
      }
    >
      <span
        className={
          'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
          (checked ? 'left-[22px]' : 'left-0.5')
        }
      />
    </button>
  );

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen pb-28 antialiased">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-white border-b border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="active:scale-95 duration-200 text-primary-container hover:bg-slate-50 p-2 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-h3 text-h3 text-primary-container">Privacy &amp; Controls</h1>
        </div>
        <button
          onClick={comingSoon('Privacy policy')}
          className="active:scale-95 duration-200 text-primary-container hover:bg-slate-50 p-2 rounded-full"
          aria-label="Info"
        >
          <span className="material-symbols-outlined">info</span>
        </button>
      </header>

      <main className="max-w-7xl mx-auto pt-24 pb-32 px-margin">
        {/* Overview */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter mb-xl">
          <div className="md:col-span-8 bg-surface-container-lowest p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="w-12 h-12 bg-secondary-container/20 rounded-full flex items-center justify-center mb-md text-secondary">
              <span className="material-symbols-outlined">verified_user</span>
            </div>
            <h2 className="font-h2 text-h2 text-primary mb-sm">Your privacy is our priority</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              At Bankist, we believe your data belongs to you. Our systems are engineered to
              provide maximum security while giving you granular control over how your
              information is utilized. We never sell your personal data to third parties.
            </p>
          </div>

          <div className="md:col-span-4 bg-primary-container p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] flex flex-col justify-between overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="font-h3 text-h3 text-white mb-xs">Security score</h3>
              <div className="text-[40px] font-black text-secondary-fixed tabular-nums">
                98
                <span className="text-lg font-medium opacity-80">/100</span>
              </div>
            </div>
            <div className="relative z-10">
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="w-[98%] bg-secondary-fixed h-full" />
              </div>
              <p className="text-white/60 text-label-md font-label-md mt-sm uppercase tracking-widest">
                Last updated: 2 minutes ago
              </p>
            </div>
            <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full border-[16px] border-secondary-fixed/5 pointer-events-none" />
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          {/* Data Sharing */}
          <section className="space-y-md">
            <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant px-sm">
              Data sharing preferences
            </h3>
            <div className="bg-surface-container-lowest rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden">
              <div className="p-lg flex items-center justify-between border-b border-slate-100 gap-md">
                <div className="flex gap-md min-w-0">
                  <div className="p-sm bg-surface-container rounded-lg text-primary h-fit shrink-0">
                    <span className="material-symbols-outlined">analytics</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-financial-data text-financial-data text-primary">
                      Third-party analytics
                    </p>
                    <p className="text-body-sm text-body-sm text-on-surface-variant">
                      Anonymized usage data to improve features.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={analytics}
                  onChange={() => setAnalytics(v => !v)}
                  label="Third-party analytics"
                />
              </div>
              <div className="p-lg flex items-center justify-between gap-md">
                <div className="flex gap-md min-w-0">
                  <div className="p-sm bg-surface-container rounded-lg text-primary h-fit shrink-0">
                    <span className="material-symbols-outlined">campaign</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-financial-data text-financial-data text-primary">
                      Marketing partners
                    </p>
                    <p className="text-body-sm text-body-sm text-on-surface-variant">
                      Personalized offers from our trusted network.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={partners}
                  onChange={() => setPartners(v => !v)}
                  label="Marketing partners"
                />
              </div>
            </div>
          </section>

          {/* Permissions */}
          <section className="space-y-md">
            <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant px-sm">
              Permissions &amp; ads
            </h3>
            <div className="bg-surface-container-lowest rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden">
              <button
                type="button"
                onClick={comingSoon('Manage permissions')}
                className="w-full p-lg flex items-center justify-between border-b border-slate-100 hover:bg-slate-50 transition-colors text-left"
              >
                <div className="flex gap-md">
                  <div className="p-sm bg-surface-container rounded-lg text-primary h-fit">
                    <span className="material-symbols-outlined">key</span>
                  </div>
                  <div>
                    <p className="font-financial-data text-financial-data text-primary">
                      Manage permissions
                    </p>
                    <p className="text-body-sm text-body-sm text-on-surface-variant">
                      Camera, location, and notification access.
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-slate-300">chevron_right</span>
              </button>
              <button
                type="button"
                onClick={comingSoon('Ad personalization')}
                className="w-full p-lg flex items-center justify-between hover:bg-slate-50 transition-colors text-left"
              >
                <div className="flex gap-md">
                  <div className="p-sm bg-surface-container rounded-lg text-primary h-fit">
                    <span className="material-symbols-outlined">ads_click</span>
                  </div>
                  <div>
                    <p className="font-financial-data text-financial-data text-primary">
                      Ad personalization
                    </p>
                    <p className="text-body-sm text-body-sm text-on-surface-variant">
                      Control how we show relevant insights to you.
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-slate-300">chevron_right</span>
              </button>
            </div>
          </section>

          {/* Data Archive */}
          <section className="space-y-md md:col-span-2">
            <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant px-sm">
              Your data archive
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
              <div className="lg:col-span-2 bg-white rounded-xl p-lg border border-slate-100 flex flex-col md:flex-row items-center gap-xl">
                {/* Vault visual (replaces stock image) */}
                <div
                  className="w-32 h-32 rounded-lg shrink-0 relative overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(135deg, #0a2540 0%, #000f22 100%)',
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-secondary-container/20 blur-2xl" />
                  </div>
                  <div className="relative z-10 flex items-center justify-center w-full h-full">
                    <span
                      className="material-symbols-outlined text-secondary-fixed"
                      style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
                    >
                      enhanced_encryption
                    </span>
                  </div>
                </div>
                <div className="text-center md:text-left">
                  <h4 className="font-h3 text-h3 text-primary mb-xs">Download my data</h4>
                  <p className="text-body-sm text-body-sm text-on-surface-variant mb-md">
                    Request a secure archive of your entire transaction history and profile
                    metadata. Available in PDF and CSV formats.
                  </p>
                  <div className="flex flex-wrap gap-sm">
                    <button
                      type="button"
                      onClick={comingSoon('Data download')}
                      className="bg-primary text-white px-md py-sm rounded-lg font-label-md text-label-md active:scale-95 transition-transform uppercase tracking-widest"
                    >
                      Request download
                    </button>
                    <button
                      type="button"
                      onClick={comingSoon('Download history')}
                      className="border border-slate-200 px-md py-sm rounded-lg font-label-md text-label-md active:scale-95 transition-transform hover:bg-slate-50 uppercase tracking-widest"
                    >
                      View history
                    </button>
                  </div>
                </div>
              </div>
              <div className="bg-secondary-container/10 border-2 border-dashed border-secondary-container/40 rounded-xl p-lg flex flex-col justify-center items-center text-center">
                <span
                  className="material-symbols-outlined text-secondary text-4xl mb-sm"
                >
                  policy
                </span>
                <h4 className="font-financial-data text-financial-data text-primary">
                  Full data policy
                </h4>
                <p className="text-body-sm text-body-sm text-on-surface-variant mb-md">
                  Read the legal framework protecting your assets.
                </p>
                <button
                  type="button"
                  onClick={comingSoon('Privacy policy')}
                  className="text-primary font-bold underline decoration-secondary decoration-2 underline-offset-4 uppercase tracking-widest text-label-md font-label-md"
                >
                  Read policy
                </button>
              </div>
            </div>
          </section>

          {/* Danger zone */}
          <section className="space-y-md md:col-span-2 pt-xl">
            <div className="bg-error-container/20 border border-error-container p-xl rounded-xl">
              <div className="flex items-center gap-sm mb-md text-error">
                <span className="material-symbols-outlined">warning</span>
                <h3 className="font-h3 text-h3">Danger zone</h3>
              </div>
              <p className="text-body-sm text-body-sm text-on-surface-variant mb-xl max-w-2xl">
                These actions are irreversible. Deleting personal data will prevent you from
                accessing transaction history, and closing your account will liquidate all
                active positions.
              </p>
              <div className="flex flex-wrap gap-md">
                <button
                  type="button"
                  onClick={handleClose}
                  className="bg-error text-white px-lg py-md rounded-lg font-label-md text-label-md flex items-center gap-xs active:scale-95 transition-transform uppercase tracking-widest"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    person_remove
                  </span>
                  Close account
                </button>
                <button
                  type="button"
                  onClick={comingSoon('Delete personal data')}
                  className="bg-white border border-error text-error px-lg py-md rounded-lg font-label-md text-label-md flex items-center gap-xs active:scale-95 transition-transform hover:bg-error/5 uppercase tracking-widest"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    delete_forever
                  </span>
                  Delete personal data
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-white/90 backdrop-blur-lg border-t border-slate-100 shadow-[0_-2px_10px_rgba(10,37,64,0.04)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium mt-1">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90">
          <span className="material-symbols-outlined">account_balance_wallet</span>
          <span className="text-[11px] font-medium mt-1">Wealth</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container font-bold active:scale-90">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            security
          </span>
          <span className="text-[11px] font-medium mt-1">Privacy</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[11px] font-medium mt-1">Profile</span>
        </button>
      </nav>
    </div>
  );
}
