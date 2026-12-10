'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface LinkedAccountsPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

interface LinkedBank {
  id: string;
  name: string;
  balance: number;
  iban: string;
  updated: string;
  color: string;
  initials: string;
}

const initialLinked: LinkedBank[] = [
  {
    id: 'l-1',
    name: 'Sparkasse Checking',
    balance: 12450,
    iban: 'DE89 **** 4421',
    updated: '2m ago',
    color: 'bg-red-600',
    initials: 'S',
  },
  {
    id: 'l-2',
    name: 'Revolut Personal',
    balance: 4210.88,
    iban: 'LT42 **** 9901',
    updated: '1h ago',
    color: 'bg-primary-container',
    initials: 'R',
  },
];

const availableBanks = [
  { name: 'Deutsche Bank', color: 'bg-blue-600', initials: 'DB' },
  { name: 'N26', color: 'bg-teal-500', initials: 'N' },
  { name: 'Commerzbank', color: 'bg-yellow-500', initials: 'C' },
  { name: 'DKB', color: 'bg-blue-500', initials: 'DK' },
];

export default function LinkedAccountsPage({
  onBack,
  onNotification,
}: LinkedAccountsPageProps) {
  const [linked, setLinked] = useState<LinkedBank[]>(initialLinked);

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  const unlink = (id: string) => {
    const bank = linked.find(l => l.id === id);
    if (!bank) return;
    setLinked(prev => prev.filter(l => l.id !== id));
    onNotification(`${bank.name} unlinked.`);
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen pb-32">
      {/* Topbar */}
      <header className="bg-white/90 backdrop-blur-md text-primary-container sticky top-0 z-50 border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between w-full px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="active:scale-95 duration-200 p-1 rounded-full hover:bg-slate-50 transition-colors"
              aria-label="Back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="font-semibold tracking-tight text-lg">Linked Accounts</h1>
          </div>
          <button
            onClick={comingSoon('Help')}
            className="active:scale-95 duration-200 p-1 rounded-full hover:bg-slate-50 transition-colors"
            aria-label="Help"
          >
            <span className="material-symbols-outlined">help_outline</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-gutter">
            {/* Security hero */}
            <div className="bg-primary-container rounded-xl p-lg flex flex-col md:flex-row items-center gap-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] relative overflow-hidden">
              <div className="flex-1 z-10">
                <div className="flex items-center gap-sm mb-base text-secondary-fixed">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                  >
                    verified_user
                  </span>
                  <span className="font-label-md text-label-md uppercase tracking-wider">
                    Security &amp; transparency
                  </span>
                </div>
                <h2 className="font-h2 text-h2 text-white mb-sm">
                  Secure, read-only connections
                </h2>
                <p className="text-on-primary-container font-body-md text-body-md">
                  Bankist uses bank-grade 256-bit encryption. We only have read-only access
                  to your data — we can never move your money or change your account details.
                </p>
              </div>
              <div className="w-full md:w-48 h-32 rounded-lg bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10 z-10">
                <span
                  className="material-symbols-outlined text-secondary-fixed/30"
                  style={{ fontSize: 64 }}
                >
                  lock_open
                </span>
              </div>
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-secondary-fixed/10 rounded-full blur-3xl" />
            </div>

            {/* Connected banks list */}
            <section>
              <div className="flex items-center justify-between mb-md">
                <h3 className="font-h3 text-h3 text-primary">Your connected banks</h3>
                <span className="font-label-md text-label-md text-outline uppercase tracking-widest">
                  {linked.length} account{linked.length === 1 ? '' : 's'} active
                </span>
              </div>

              {linked.length === 0 ? (
                <div className="bg-white p-lg rounded-xl border border-slate-100 text-center">
                  <span
                    className="material-symbols-outlined text-outline mb-sm"
                    style={{ fontSize: 40 }}
                  >
                    link_off
                  </span>
                  <p className="font-financial-data text-financial-data text-primary-container">
                    No banks linked yet
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
                    Connect an external account to see your full picture.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-base">
                  {linked.map(bank => (
                    <div
                      key={bank.id}
                      className="bg-white p-md rounded-xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow gap-md"
                    >
                      <div className="flex items-center gap-md min-w-0">
                        <div
                          className={
                            'w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg shrink-0 ' +
                            bank.color
                          }
                        >
                          {bank.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-h3 text-h3 text-primary truncate">{bank.name}</p>
                          <div className="flex items-center gap-sm flex-wrap">
                            <div className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-secondary-fixed" />
                              <span className="text-label-md font-label-md text-secondary">
                                Live
                              </span>
                            </div>
                            <span className="text-outline text-body-sm">
                              · Updated {bank.updated}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-financial-data text-financial-data text-primary">
                          {formatEUR(bank.balance)}
                        </p>
                        <span className="text-body-sm text-body-sm text-outline block">
                          {bank.iban}
                        </span>
                        <button
                          type="button"
                          onClick={() => unlink(bank.id)}
                          className="text-error text-[11px] font-semibold hover:underline mt-1 uppercase tracking-widest"
                        >
                          Unlink
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Link CTA */}
            <button
              type="button"
              onClick={comingSoon('Link new account')}
              className="w-full bg-secondary-container hover:bg-secondary-fixed transition-colors py-lg rounded-xl flex items-center justify-center gap-md shadow-md active:scale-[0.98] duration-150"
            >
              <span className="material-symbols-outlined">add_circle</span>
              <span className="font-h3 text-h3 text-primary-container">
                Link new account
              </span>
            </button>
          </div>

          {/* Right column */}
          <div className="lg:col-span-4 space-y-gutter">
            {/* Available banks */}
            <div className="bg-white p-lg rounded-xl shadow-md border border-slate-50">
              <h3 className="font-h3 text-h3 text-primary mb-lg">Available banks</h3>
              <div className="grid grid-cols-2 gap-md">
                {availableBanks.map(b => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={comingSoon(`Connect ${b.name}`)}
                    className="flex flex-col items-center gap-sm p-sm rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <div
                      className={
                        'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs ' +
                        b.color
                      }
                    >
                      {b.initials}
                    </div>
                    <span className="text-body-sm text-body-sm font-medium">
                      {b.name}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={comingSoon('All banks')}
                className="w-full mt-lg py-sm text-primary font-label-md text-label-md border-t border-slate-100 pt-md hover:text-secondary transition-colors uppercase tracking-widest"
              >
                View all 400+ banks
              </button>
            </div>

            {/* Value props */}
            <div className="space-y-md">
              <div className="bg-surface-container-lowest p-lg rounded-xl border border-slate-100 flex gap-md">
                <div className="w-10 h-10 rounded-full bg-secondary-container/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-secondary">
                    account_balance_wallet
                  </span>
                </div>
                <div>
                  <h4 className="font-h3 text-[16px] text-primary">Global net worth</h4>
                  <p className="text-body-sm text-body-sm text-outline mt-1">
                    See your entire financial life in one place, updated in real-time across
                    all currencies.
                  </p>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-lg rounded-xl border border-slate-100 flex gap-md">
                <div className="w-10 h-10 rounded-full bg-secondary-container/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-secondary">
                    analytics
                  </span>
                </div>
                <div>
                  <h4 className="font-h3 text-[16px] text-primary">Unified analytics</h4>
                  <p className="text-body-sm text-body-sm text-outline mt-1">
                    Categorize spending automatically across multiple banks to find saving
                    opportunities.
                  </p>
                </div>
              </div>
            </div>

            {/* Promo */}
            <div className="bg-gradient-to-br from-primary-container to-[#1a3a5a] p-lg rounded-xl text-white relative overflow-hidden group">
              <h4 className="font-h3 text-h3 mb-sm">Ready for Premium?</h4>
              <p className="text-body-sm text-body-sm text-on-primary-container mb-md">
                Unlock unlimited accounts and smart investment tracking with Bankist Plus.
              </p>
              <button
                type="button"
                onClick={comingSoon('Bankist Plus')}
                className="px-md py-sm bg-white text-primary-container rounded-lg font-label-md text-label-md hover:bg-secondary-container transition-colors"
              >
                Upgrade now
              </button>
              <span
                className="material-symbols-outlined absolute -bottom-4 -right-4 text-white/5 group-hover:scale-110 transition-transform"
                style={{ fontSize: 80 }}
              >
                auto_graph
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="bg-white fixed bottom-0 w-full rounded-t-2xl border-t border-slate-100 shadow-[0_-4px_20px_rgba(10,37,64,0.08)] z-50 flex justify-around items-center px-4 pb-6 pt-3 md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">
            Home
          </span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">
            Payments
          </span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container bg-emerald-50 rounded-xl px-4 py-1.5 active:scale-90 transition-transform duration-150">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            account_balance
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">
            Accounts
          </span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[11px] font-medium uppercase tracking-wider mt-1">
            Profile
          </span>
        </button>
      </nav>
    </div>
  );
}
