'use client';

import type { Account } from '@/lib/types';
import { getLoansFor, getRecentLoanPayments } from '@/lib/data';
import LoanSummaryCard from './LoanSummaryCard';
import LoanCard from './LoanCard';
import RepaymentsTable from './RepaymentsTable';

interface LoanCenterPageProps {
  currentAccount: Account;
  onBack: () => void;
  onApplyNewLoan: () => void;
}

export default function LoanCenterPage({
  currentAccount,
  onBack,
  onApplyNewLoan,
}: LoanCenterPageProps) {
  const loans = getLoansFor(currentAccount);
  const payments = getRecentLoanPayments();
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="bg-background text-on-surface min-h-screen pb-24 md:pb-12">
      {/* Topbar */}
      <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-100 shadow-sm">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-md">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <span className="text-xl font-bold text-slate-900 tracking-tighter">
              Loan Center
            </span>
          </div>
          <div className="flex items-center gap-md">
            <button
              className="hover:bg-slate-50 transition-colors p-2 rounded-full"
              aria-label="Notifications"
            >
              <span className="material-symbols-outlined text-slate-900">notifications</span>
            </button>
            <div className="w-8 h-8 rounded-full border border-slate-200 bg-primary-container text-white flex items-center justify-center font-semibold text-xs">
              {initials}
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Header */}
        <section className="mb-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-md">
            <div>
              <h1 className="font-h1 text-h1 text-primary">Your Loans</h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Track your active repayments and equity growth.
              </p>
            </div>
            <button
              onClick={onApplyNewLoan}
              className="bg-primary text-on-primary px-lg py-md rounded-xl font-h3 text-h3 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-sm"
            >
              <span className="material-symbols-outlined">add_circle</span>
              Apply for a New Loan
            </button>
          </div>
        </section>

        {/* Bento */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-lg">
          <div className="md:col-span-12 lg:col-span-4">
            <LoanSummaryCard loans={loans} />
          </div>

          <div className="md:col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-lg">
            {loans.map(l => (
              <LoanCard key={l.id} loan={l} />
            ))}
          </div>

          <div className="md:col-span-12">
            <RepaymentsTable payments={payments} />
          </div>
        </div>
      </main>

      {/* Bottom Nav (mobile only) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <div className="flex justify-around items-center px-4 py-3">
          <button
            onClick={onBack}
            className="flex flex-col items-center justify-center text-slate-400 px-3 py-1.5 hover:text-slate-600 active:scale-90 transition-transform duration-200"
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-[11px] font-medium">Dashboard</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-900 bg-slate-50 rounded-xl px-3 py-1.5 active:scale-90 transition-transform duration-200">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              account_balance
            </span>
            <span className="text-[11px] font-bold">Loans</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 px-3 py-1.5 hover:text-slate-600 active:scale-90 transition-transform duration-200">
            <span className="material-symbols-outlined">payments</span>
            <span className="text-[11px] font-medium">Payments</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 px-3 py-1.5 hover:text-slate-600 active:scale-90 transition-transform duration-200">
            <span className="material-symbols-outlined">contact_support</span>
            <span className="text-[11px] font-medium">Help</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
