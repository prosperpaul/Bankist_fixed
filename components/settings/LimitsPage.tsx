'use client';

import { useState } from 'react';
import type { Account, Card } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface LimitsPageProps {
  currentAccount: Account;
  cards: Card[];
  onBack: () => void;
  onNotification: (msg: string) => void;
}

export default function LimitsPage({
  currentAccount,
  cards,
  onBack,
  onNotification,
}: LimitsPageProps) {
  const firstActive = cards.find(c => !c.status || c.status === 'active') ?? cards[0];
  const holder = currentAccount.owner.toUpperCase();

  const [atmLimit, setAtmLimit] = useState(500);
  const [onlineLimit, setOnlineLimit] = useState(1500);
  const [contactlessLimit, setContactlessLimit] = useState(150);

  const [blockOnline, setBlockOnline] = useState(false);
  const [blockInternational, setBlockInternational] = useState(true);
  const [magstripe, setMagstripe] = useState(false);

  const dailyLimit = 2000;
  const dailyUsed = 450;
  const monthlyLimit = 10000;
  const monthlyUsed = 2840;

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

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
        (checked ? 'bg-secondary' : 'bg-surface-container-highest')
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
    <div className="bg-surface font-body-md text-on-surface min-h-screen pb-28 antialiased">
      {/* TopAppBar */}
      <header className="bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-4 h-16 w-full sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-50 transition-colors active:scale-95"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg text-slate-900">Card Limits</h1>
        </div>
        <button
          onClick={comingSoon('Limits options')}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-50 transition-colors active:scale-95"
          aria-label="More"
        >
          <span className="material-symbols-outlined text-slate-900">more_vert</span>
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-margin py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Left: card + usage */}
          <div className="lg:col-span-5 space-y-lg">
            {/* Card visual */}
            <section
              className="relative h-64 w-full rounded-2xl overflow-hidden shadow-lg p-8 text-white flex flex-col justify-between"
              style={{
                background:
                  'linear-gradient(135deg, #0a2540 0%, #000f22 100%)',
              }}
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                  backgroundSize: '24px 24px',
                }}
              />
              <div className="relative z-10 flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-label-md font-label-md opacity-70 uppercase tracking-widest">
                    Bankist Visa Debit
                  </span>
                  <span className="font-h3 tracking-widest mt-1">
                    {firstActive?.maskedPan ?? '•••• •••• •••• ••••'}
                  </span>
                </div>
                <div className="h-10 w-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <span className="material-symbols-outlined">contactless</span>
                </div>
              </div>
              <div className="relative z-10 flex justify-between items-end">
                <div className="flex flex-col">
                  <span className="text-label-md font-label-md opacity-70 uppercase tracking-widest">
                    Card holder
                  </span>
                  <span className="font-medium">{holder}</span>
                </div>
                <div className="h-10 w-14 bg-white/10 rounded-md backdrop-blur-sm flex items-center justify-center border border-white/20">
                  <span className="text-white font-bold italic text-xs">VISA</span>
                </div>
              </div>
            </section>

            {/* Overview cards */}
            <div className="grid grid-cols-1 gap-md">
              <div className="bg-white rounded-xl p-md shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
                <div className="flex justify-between items-center mb-base">
                  <h3 className="font-h3 text-h3 text-primary">Daily spending limit</h3>
                  <span className="text-body-sm font-financial-data text-on-primary-container">
                    {formatEUR(dailyUsed)} of {formatEUR(dailyLimit)} used
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden mt-md">
                  <div
                    className="bg-secondary-container h-full"
                    style={{ width: `${(dailyUsed / dailyLimit) * 100}%` }}
                  />
                </div>
                <p className="text-label-md font-label-md text-outline mt-sm">
                  Renews in 14h 22m
                </p>
              </div>

              <div className="bg-white rounded-xl p-md shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
                <div className="flex justify-between items-center mb-base">
                  <h3 className="font-h3 text-h3 text-primary">Monthly spending limit</h3>
                  <span className="text-body-sm font-financial-data text-on-primary-container">
                    {formatEUR(monthlyUsed)} of {formatEUR(monthlyLimit)} used
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden mt-md">
                  <div
                    className="bg-secondary-container h-full"
                    style={{ width: `${(monthlyUsed / monthlyLimit) * 100}%` }}
                  />
                </div>
                <p className="text-label-md font-label-md text-outline mt-sm">
                  22 days remaining
                </p>
              </div>
            </div>

            {/* Temp lift */}
            <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-md flex items-center gap-md">
              <div className="h-12 w-12 rounded-full bg-secondary-fixed flex items-center justify-center text-primary-container shrink-0">
                <span className="material-symbols-outlined">bolt</span>
              </div>
              <div className="flex-1">
                <h4 className="font-h3 text-body-md text-primary font-bold">
                  Temporary increase limits
                </h4>
                <p className="text-body-sm text-outline">
                  Lift limits for 24 hours for a large purchase.
                </p>
              </div>
              <button
                type="button"
                onClick={comingSoon('Temporary limit lift')}
                className="bg-primary text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all uppercase tracking-widest"
              >
                Activate
              </button>
            </div>
          </div>

          {/* Right: category sliders + security */}
          <div className="lg:col-span-7 space-y-lg">
            <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
              <h2 className="font-h2 text-h2 text-primary mb-lg">Category limits</h2>

              <div className="space-y-xl">
                {/* ATM */}
                <div className="space-y-md">
                  <div className="flex justify-between items-center gap-md">
                    <div className="flex items-center gap-sm">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined">atm</span>
                      </div>
                      <span className="font-h3 text-body-md">ATM withdrawals</span>
                    </div>
                    <span className="font-financial-data text-h3 text-primary whitespace-nowrap">
                      {formatEUR(atmLimit)}{' '}
                      <span className="text-body-sm text-outline">/ day</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step={50}
                    value={atmLimit}
                    onChange={e => setAtmLimit(Number(e.target.value))}
                    className="w-full accent-secondary h-1.5 bg-surface-container-highest rounded-full appearance-none cursor-pointer"
                  />
                </div>

                {/* Online */}
                <div className="space-y-md">
                  <div className="flex justify-between items-center gap-md">
                    <div className="flex items-center gap-sm">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined">shopping_cart</span>
                      </div>
                      <span className="font-h3 text-body-md">Online shopping</span>
                    </div>
                    <span className="font-financial-data text-h3 text-primary whitespace-nowrap">
                      {formatEUR(onlineLimit)}{' '}
                      <span className="text-body-sm text-outline">/ day</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5000}
                    step={100}
                    value={onlineLimit}
                    onChange={e => setOnlineLimit(Number(e.target.value))}
                    className="w-full accent-secondary h-1.5 bg-surface-container-highest rounded-full appearance-none cursor-pointer"
                  />
                </div>

                {/* Contactless */}
                <div className="space-y-md">
                  <div className="flex justify-between items-center gap-md">
                    <div className="flex items-center gap-sm">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined">contactless</span>
                      </div>
                      <span className="font-h3 text-body-md">Contactless payments</span>
                    </div>
                    <span className="font-financial-data text-h3 text-primary whitespace-nowrap">
                      {formatEUR(contactlessLimit)}{' '}
                      <span className="text-body-sm text-outline">/ transaction</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={500}
                    step={10}
                    value={contactlessLimit}
                    onChange={e => setContactlessLimit(Number(e.target.value))}
                    className="w-full accent-secondary h-1.5 bg-surface-container-highest rounded-full appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Security toggles */}
            <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
              <h2 className="font-h2 text-h2 text-primary mb-lg">Security settings</h2>
              <div className="divide-y divide-surface-container-high">
                <div className="py-md flex justify-between items-center gap-md">
                  <div className="flex flex-col">
                    <span className="font-h3 text-body-md">Block all online payments</span>
                    <span className="text-body-sm text-outline">
                      Prevent any e-commerce transactions
                    </span>
                  </div>
                  <Toggle
                    checked={blockOnline}
                    onChange={() => setBlockOnline(v => !v)}
                    label="Block all online payments"
                  />
                </div>
                <div className="py-md flex justify-between items-center gap-md">
                  <div className="flex flex-col">
                    <span className="font-h3 text-body-md">
                      Block international transactions
                    </span>
                    <span className="text-body-sm text-outline">
                      Disable card usage outside of domestic region
                    </span>
                  </div>
                  <Toggle
                    checked={blockInternational}
                    onChange={() => setBlockInternational(v => !v)}
                    label="Block international transactions"
                  />
                </div>
                <div className="py-md flex justify-between items-center gap-md">
                  <div className="flex flex-col">
                    <span className="font-h3 text-body-md">Magstripe usage</span>
                    <span className="text-body-sm text-outline">
                      Enable for older swipe-only terminals
                    </span>
                  </div>
                  <Toggle
                    checked={magstripe}
                    onChange={() => setMagstripe(v => !v)}
                    label="Magstripe usage"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="bg-white/80 backdrop-blur-md fixed bottom-0 w-full z-50 border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.04)] flex justify-around items-center h-20 px-6 md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-900 active:scale-90 transition-transform duration-200"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium mt-1">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container font-bold active:scale-90 transition-transform duration-200">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            credit_card
          </span>
          <span className="text-[11px] font-bold mt-1">Cards</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-900 active:scale-90 transition-transform duration-200">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium mt-1">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-900 active:scale-90 transition-transform duration-200">
          <span className="material-symbols-outlined">menu</span>
          <span className="text-[11px] font-medium mt-1">More</span>
        </button>
      </nav>
    </div>
  );
}
