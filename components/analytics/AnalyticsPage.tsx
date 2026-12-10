'use client';

import type { Account } from '@/lib/types';
import { formatTimer } from '@/lib/format';
import { getTopMerchants, monthlyBudgets, monthlyTrend } from '@/lib/data';
import MonthlyTrendCard from './MonthlyTrendCard';
import CategoryDonutCard from './CategoryDonutCard';
import BudgetsCard from './BudgetsCard';
import TopMerchantsCard from './TopMerchantsCard';

interface AnalyticsPageProps {
  currentAccount: Account;
  timer: number;
  onBack: () => void;
}

export default function AnalyticsPage({ currentAccount, timer, onBack }: AnalyticsPageProps) {
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const merchants = getTopMerchants(currentAccount);

  return (
    <div className="bg-background text-on-background min-h-screen pb-24">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-white border-b border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center font-semibold text-sm">
            {initials}
          </div>
          <h1 className="font-semibold tracking-tight text-slate-900 text-lg">Analytics</h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-full">
            <span
              className="material-symbols-outlined text-primary"
              style={{ fontSize: 18 }}
            >
              schedule
            </span>
            <span className="text-label-md font-financial-data text-primary">
              {formatTimer(timer)}
            </span>
          </div>
          <button
            className="text-slate-900 hover:bg-slate-50 p-2 rounded-full transition-colors active:scale-95 duration-200"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined">notifications</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-margin pt-24 pb-12">
        <MonthlyTrendCard trend={monthlyTrend} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-lg">
          <CategoryDonutCard account={currentAccount} />
          <BudgetsCard budgets={monthlyBudgets} />
        </div>

        <TopMerchantsCard merchants={merchants} />
      </main>

      {/* Bottom Nav (mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 bg-white/90 backdrop-blur-md border-t border-slate-100 shadow-[0_-2px_10px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 px-4 py-1 hover:text-emerald-500 active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-emerald-600 bg-emerald-50/50 rounded-xl px-4 py-1 active:scale-90 transition-transform duration-150">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            analytics
          </span>
          <span className="text-[11px] font-bold">Analytics</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 px-4 py-1 hover:text-emerald-500 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 px-4 py-1 hover:text-emerald-500 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">credit_card</span>
          <span className="text-[11px] font-medium">Cards</span>
        </button>
      </nav>
    </div>
  );
}
