'use client';

import { useMemo, useState } from 'react';
import type { Account } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface RewardsPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

interface RewardActivity {
  id: string;
  merchant: string;
  icon: string;
  date: string;
  cashback?: number;
  points: number;
  isBonus?: boolean;
}

const recentActivity: RewardActivity[] = [
  {
    id: 'r-1',
    merchant: 'Amazon.de purchase',
    icon: 'local_mall',
    date: 'Oct 24, 2026',
    cashback: 2.45,
    points: 12,
  },
  {
    id: 'r-2',
    merchant: 'La Trattoria Milano',
    icon: 'restaurant',
    date: 'Oct 22, 2026',
    cashback: 1.2,
    points: 8,
  },
  {
    id: 'r-3',
    merchant: 'Reward multiplier activated',
    icon: 'bolt',
    date: 'Oct 20, 2026',
    points: 500,
    isBonus: true,
  },
];

function makeReferralCode(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash * 31 + username.charCodeAt(i)) >>> 0;
  }
  const suffix = (hash % 9000 + 1000).toString();
  return `BANKIST-${suffix}${username.slice(0, 1).toUpperCase()}`;
}

export default function RewardsPage({
  currentAccount,
  onBack,
  onNotification,
}: RewardsPageProps) {
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const referralCode = useMemo(
    () => makeReferralCode(currentAccount.username),
    [currentAccount.username]
  );

  const [boostActive, setBoostActive] = useState(false);

  const tierPoints = 12450;
  const pointsLeft = 2550;
  const pctToPlatinum = (tierPoints / (tierPoints + pointsLeft)) * 100;
  const cashbackMonth = 42.8;
  const cashbackLifetime = 1248.15;

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  const copyCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(referralCode).catch(() => {});
    }
    onNotification(`Referral code ${referralCode} copied.`);
  };

  return (
    <div className="bg-background text-on-surface min-h-screen pb-28">
      {/* TopAppBar */}
      <header className="bg-white fixed top-0 w-full z-50 border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-6 h-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="hover:bg-slate-50 transition-colors p-2 rounded-full"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <h1 className="text-lg font-bold text-slate-900">Rewards</h1>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-[10px] text-white font-bold">
            {initials}
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 md:px-margin max-w-7xl mx-auto space-y-gutter">
        {/* Membership Tier Card */}
        <section className="mt-4">
          <div className="bg-primary-container rounded-2xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)] relative overflow-hidden text-white">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-secondary-fixed opacity-10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-8 gap-md">
                <div>
                  <span className="bg-secondary-fixed/20 text-secondary-fixed text-label-md font-label-md px-3 py-1 rounded-full border border-secondary-fixed/30 mb-2 inline-block uppercase tracking-widest">
                    Gold status
                  </span>
                  <h2 className="text-h1 font-h1">Premium Tier</h2>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-label-md font-label-md text-on-primary-container uppercase tracking-widest">
                    Current points
                  </p>
                  <p className="text-h2 font-h2 font-financial-data tabular-nums">
                    {tierPoints.toLocaleString('en-US')}
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-body-sm text-on-primary-container">
                  <span>Progress to Platinum</span>
                  <span>{pointsLeft.toLocaleString('en-US')} pts left</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3">
                  <div
                    className="bg-secondary-fixed h-3 rounded-full shadow-[0_0_8px_rgba(85,252,218,0.4)]"
                    style={{ width: `${pctToPlatinum}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cashback + Categories Bento */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Cashback Summary */}
          <section className="md:col-span-5 bg-white rounded-xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-secondary-container/20 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-secondary">payments</span>
                </div>
                <h3 className="text-h3 font-h3 text-primary">Cashback</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-body-sm text-on-surface-variant">This month</p>
                  <p className="text-h2 font-h2 font-financial-data tabular-nums text-primary">
                    {formatEUR(cashbackMonth)}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-body-sm text-on-surface-variant">Lifetime earnings</p>
                  <p className="text-body-lg font-body-lg font-financial-data tabular-nums text-on-surface">
                    {formatEUR(cashbackLifetime)}
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={comingSoon('Redeem cashback')}
              className="mt-6 w-full bg-secondary-fixed text-primary font-semibold py-3 rounded-xl hover:opacity-90 active:scale-95 transition-all"
            >
              Redeem now
            </button>
          </section>

          {/* Category multipliers */}
          <section className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { pct: '3%', label: 'On travel', icon: 'flight' },
              { pct: '2%', label: 'Groceries', icon: 'shopping_cart' },
              { pct: '1%', label: 'Everything else', icon: 'star' },
            ].map(item => (
              <div
                key={item.label}
                className="bg-white p-5 rounded-xl shadow-[0_2px_4px_rgba(10,37,64,0.05)] border border-slate-50 flex flex-col items-center text-center"
              >
                <div className="bg-secondary-container/10 w-12 h-12 rounded-full flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-secondary">{item.icon}</span>
                </div>
                <p className="text-h2 font-h2 font-bold text-primary">{item.pct}</p>
                <p className="text-body-sm text-on-surface-variant">{item.label}</p>
              </div>
            ))}

            <div className="sm:col-span-3 bg-primary-container p-6 rounded-xl text-white flex items-center justify-between gap-md">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-secondary-fixed text-3xl">
                  bolt
                </span>
                <div>
                  <h4 className="font-bold">Boost rewards</h4>
                  <p className="text-body-sm text-on-primary-container">
                    {boostActive
                      ? '5% on dining active · resets in 24h'
                      : 'Activate 5% on dining for 24h'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBoostActive(v => !v);
                  onNotification(
                    boostActive ? 'Boost deactivated.' : 'Boost active · 5% on dining for 24h.'
                  );
                }}
                className={
                  'px-4 py-2 rounded-lg text-sm transition-colors border whitespace-nowrap ' +
                  (boostActive
                    ? 'bg-secondary-fixed text-on-secondary-fixed border-secondary-fixed'
                    : 'bg-white/10 hover:bg-white/20 border-white/20')
                }
              >
                {boostActive ? 'Active' : 'Activate'}
              </button>
            </div>
          </section>
        </div>

        {/* Refer a Friend */}
        <section className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="p-8 space-y-6">
              <div>
                <h3 className="text-h2 font-h2 text-primary mb-2">Refer a friend</h3>
                <p className="text-body-md text-on-surface-variant">
                  Earn €50 for every friend who joins Bankist and makes their first
                  transaction.
                </p>
              </div>
              <div className="p-4 bg-surface-container-low rounded-xl border border-dashed border-outline-variant flex items-center justify-between gap-md">
                <div className="min-w-0">
                  <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">
                    Your referral code
                  </p>
                  <p className="font-financial-data text-body-lg text-primary tracking-widest font-bold truncate">
                    {referralCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="text-secondary hover:underline font-semibold flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    content_copy
                  </span>
                  Copy
                </button>
              </div>
              <button
                type="button"
                onClick={comingSoon('Invite friends')}
                className="w-full bg-primary-container text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary transition-colors"
              >
                <span className="material-symbols-outlined">group_add</span>
                Invite friends
              </button>
            </div>

            {/* Decorative gradient panel (replaces design's stock photo) */}
            <div className="hidden md:block relative min-h-[300px] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-secondary-container via-secondary-fixed to-primary-fixed" />
              <div className="absolute top-10 left-10 w-40 h-40 bg-white opacity-40 blur-3xl rounded-full" />
              <div className="absolute bottom-6 right-6 w-48 h-48 bg-secondary opacity-30 blur-3xl rounded-full" />
              <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
              <div className="absolute bottom-8 right-8 flex flex-col items-end text-right">
                <div className="flex -space-x-3 mb-sm">
                  <div className="w-12 h-12 rounded-full bg-primary-container border-2 border-white flex items-center justify-center text-white font-bold">
                    AD
                  </div>
                  <div className="w-12 h-12 rounded-full bg-secondary border-2 border-white flex items-center justify-center text-white font-bold">
                    JS
                  </div>
                  <div className="w-12 h-12 rounded-full bg-tertiary-fixed-dim border-2 border-white flex items-center justify-center text-on-tertiary-fixed-variant font-bold">
                    +5
                  </div>
                </div>
                <p className="font-label-md text-label-md text-on-secondary-fixed-variant uppercase tracking-widest">
                  5 friends joined
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-h3 font-h3 text-primary">Recent activity</h3>
            <button
              type="button"
              onClick={comingSoon('All rewards activity')}
              className="text-body-sm text-secondary font-semibold hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((item, i) => {
              const isLast = i === recentActivity.length - 1;
              return (
                <div
                  key={item.id}
                  className={
                    'flex items-center justify-between py-3 ' +
                    (!isLast ? 'border-b border-slate-50' : '')
                  }
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary text-xl">
                        {item.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-body-md font-semibold text-primary truncate">
                        {item.merchant}
                      </p>
                      <p className="text-body-sm text-on-surface-variant">{item.date}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="text-financial-data font-financial-data text-secondary">
                      {item.isBonus
                        ? 'Bonus'
                        : item.cashback != null
                          ? `+ ${formatEUR(item.cashback)}`
                          : ''}
                    </p>
                    <p className="text-label-md font-label-md text-on-surface-variant">
                      + {item.points} pts
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom nav */}
      <nav className="bg-white/95 backdrop-blur-md fixed bottom-0 w-full z-50 rounded-t-2xl border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <div className="flex justify-around items-center h-20 pb-4 px-2 w-full max-w-lg mx-auto">
          <button
            onClick={onBack}
            className="flex flex-col items-center justify-center text-slate-400 hover:text-teal-500 transition-all duration-300"
          >
            <span className="material-symbols-outlined">home</span>
            <span className="text-[11px] font-semibold">Home</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 hover:text-teal-500 transition-all duration-300">
            <span className="material-symbols-outlined">credit_card</span>
            <span className="text-[11px] font-semibold">Cards</span>
          </button>
          <button className="flex flex-col items-center justify-center text-teal-600 transition-all duration-300">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              military_tech
            </span>
            <span className="text-[11px] font-semibold">Rewards</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 hover:text-teal-500 transition-all duration-300">
            <span className="material-symbols-outlined">payments</span>
            <span className="text-[11px] font-semibold">Payments</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 hover:text-teal-500 transition-all duration-300">
            <span className="material-symbols-outlined">person</span>
            <span className="text-[11px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
