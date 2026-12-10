'use client';

import type { Account } from '@/lib/types';
import { formatTimer } from '@/lib/format';
import { getGoalActivity, getGoalsFor } from '@/lib/data';
import FeaturedGoalCard from './FeaturedGoalCard';
import TotalSavingsCard from './TotalSavingsCard';
import GoalCard from './GoalCard';
import NewGoalCTA from './NewGoalCTA';
import GoalActivityTable from './GoalActivityTable';

interface GoalsListPageProps {
  currentAccount: Account;
  timer: number;
  onBack: () => void;
  onOpenGoal: (goalId: string) => void;
  onNotification: (msg: string) => void;
}

export default function GoalsListPage({
  currentAccount,
  timer,
  onBack,
  onOpenGoal,
  onNotification,
}: GoalsListPageProps) {
  const goals = getGoalsFor(currentAccount);
  const activity = getGoalActivity();
  const featured = goals.find(g => g.featured) ?? goals[0];
  const others = goals.filter(g => !g.featured || g.id !== featured?.id);
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleCreate = () => onNotification('Create New Goal · design coming soon.');

  return (
    <div className="bg-surface text-on-surface min-h-screen antialiased pb-24 md:pb-12">
      {/* TopAppBar */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center font-semibold text-sm border-2 border-secondary-fixed">
              {initials}
            </div>
            <span className="font-bold text-primary-container tracking-tight text-lg">
              Bankist
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={onBack}
              className="text-slate-500 font-body-sm hover:bg-slate-50 px-3 py-2 rounded-lg transition-all"
            >
              Home
            </button>
            <button className="text-slate-500 font-body-sm hover:bg-slate-50 px-3 py-2 rounded-lg transition-all">
              Payments
            </button>
            <button className="text-primary-container font-bold font-body-sm hover:bg-slate-50 px-3 py-2 rounded-lg transition-all">
              Savings
            </button>
            <button className="text-slate-500 font-body-sm hover:bg-slate-50 px-3 py-2 rounded-lg transition-all">
              Support
            </button>
          </nav>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-full">
            <span
              className="material-symbols-outlined text-on-primary-container"
              style={{ fontSize: 16 }}
            >
              timer
            </span>
            <span className="font-semibold text-sm text-primary-container">
              {formatTimer(timer)}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="font-h1 text-h1 text-primary mb-2">Savings Goals</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Track your dreams and secure your future. Set milestones, automate savings, and
              watch your wealth grow.
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-primary text-on-primary font-label-md text-label-md px-6 py-4 rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 w-full md:w-auto justify-center"
          >
            <span className="material-symbols-outlined">add_circle</span>
            Create New Goal
          </button>
        </div>

        {/* Bento */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12">
          {featured && (
            <FeaturedGoalCard goal={featured} onClick={() => onOpenGoal(featured.id)} />
          )}
          <TotalSavingsCard goals={goals} />
          {others.map(g => (
            <GoalCard key={g.id} goal={g} onClick={() => onOpenGoal(g.id)} />
          ))}
          <NewGoalCTA onClick={handleCreate} />
        </div>

        <GoalActivityTable activity={activity} />
      </main>

      {/* Bottom Nav (mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-16 px-4 bg-white border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 transition-transform duration-150 active:scale-90"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[12px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 transition-transform duration-150 active:scale-90">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[12px] font-medium">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container font-bold transition-transform duration-150 active:scale-90">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            savings
          </span>
          <span className="text-[12px] font-medium">Savings</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 transition-transform duration-150 active:scale-90">
          <span className="material-symbols-outlined">support_agent</span>
          <span className="text-[12px] font-medium">Support</span>
        </button>
      </nav>

      {/* FAB (mobile) */}
      <button
        onClick={handleCreate}
        className="md:hidden fixed bottom-20 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center z-40 active:scale-90 transition-transform"
        aria-label="Create goal"
      >
        <span className="material-symbols-outlined text-2xl">add</span>
      </button>
    </div>
  );
}
