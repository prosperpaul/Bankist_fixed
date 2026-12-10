'use client';

import { useMemo, useState } from 'react';
import type { Account, Goal } from '@/lib/types';
import { formatEUR, formatTimer } from '@/lib/format';
import { getGoalActivity } from '@/lib/data';

interface GoalDetailPageProps {
  currentAccount: Account;
  goal: Goal;
  timer: number;
  onBack: () => void;
  onBackToList: () => void;
  onNotification: (msg: string) => void;
}

function daysBetween(a: Date, b: Date) {
  const ms = b.getTime() - a.getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

export default function GoalDetailPage({
  currentAccount,
  goal,
  timer,
  onBack,
  onBackToList,
  onNotification,
}: GoalDetailPageProps) {
  const [roundUpsOn, setRoundUpsOn] = useState(goal.automations?.roundUps.enabled ?? false);
  const [recurringOn, setRecurringOn] = useState(
    goal.automations?.recurring.enabled ?? false
  );

  const pct = Math.min(100, (goal.current / goal.target) * 100);
  const daysLeft = daysBetween(new Date(), goal.deadline);
  const remaining = Math.max(0, goal.target - goal.current);
  const projectedEndLabel = goal.projectedEnd?.toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
  });

  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const activity = useMemo(
    () => getGoalActivity().filter(a => a.goalId === goal.id).slice(0, 4),
    [goal.id]
  );

  const comingSoon = (label: string) => () =>
    onNotification(`${label} · design coming soon.`);

  return (
    <div className="bg-background text-on-background min-h-screen pb-24 md:pb-12">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToList}
              className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-secondary-container bg-primary-container text-white flex items-center justify-center font-semibold text-sm">
              {initials}
            </div>
            <h1 className="font-h2 text-h2 text-primary tracking-tight">Bankist</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-label-md text-label-md bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full">
              {formatTimer(timer)}
            </span>
            <button
              onClick={comingSoon('Settings')}
              className="text-primary p-2 hover:bg-slate-50 rounded-full transition-all duration-200 active:scale-95"
              aria-label="Settings"
            >
              <span className="material-symbols-outlined">settings</span>
            </button>
          </div>
        </div>
      </header>

      <main className="pt-24 px-4 md:px-margin max-w-7xl mx-auto">
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter mb-xl">
          <div>
            <nav className="flex items-center gap-2 text-on-primary-container font-label-md text-label-md mb-2">
              <button onClick={onBackToList} className="hover:underline">
                Savings
              </button>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                chevron_right
              </span>
              <span className="text-primary font-bold">{goal.name}</span>
            </nav>
            <h2 className="font-display text-display text-primary leading-none">
              {goal.name}
            </h2>
            {goal.description && (
              <p className="font-body-lg text-body-lg text-on-primary-container mt-2">
                {goal.description}
              </p>
            )}
          </div>
          <div className="flex gap-sm">
            <button
              onClick={comingSoon('Edit Goal')}
              className="flex items-center gap-2 bg-white border-[1.5px] border-outline-variant px-md py-sm rounded-xl font-financial-data text-financial-data text-primary hover:bg-slate-50 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined">edit</span> Edit Goal
            </button>
            <button
              onClick={comingSoon('Add Funds')}
              className="flex items-center gap-2 bg-primary text-white px-md py-sm rounded-xl font-financial-data text-financial-data hover:opacity-90 transition-all active:scale-95 shadow-lg"
            >
              <span className="material-symbols-outlined">add</span> Add Funds
            </button>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Main Progress Card */}
          <div className="md:col-span-8 bg-white rounded-2xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-xl opacity-10 pointer-events-none">
              <span
                className="material-symbols-outlined text-primary"
                style={{ fontSize: 120, fontVariationSettings: "'FILL' 1" }}
              >
                {goal.icon}
              </span>
            </div>

            <div className="flex flex-col h-full justify-between gap-xl relative z-10">
              <div className="flex justify-between items-start gap-md">
                <div>
                  <p className="font-label-md text-label-md text-on-primary-container uppercase tracking-wider mb-1">
                    Current progress
                  </p>
                  <h3 className="font-display text-display text-primary">
                    {formatEUR(goal.current)}
                  </h3>
                  <p className="font-body-md text-body-md text-secondary font-semibold">
                    {Math.round(pct)}% of {formatEUR(goal.target)} goal
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-label-md text-label-md text-on-primary-container uppercase tracking-wider mb-1">
                    Days remaining
                  </p>
                  <h3 className="font-h1 text-h1 text-primary">{daysLeft}</h3>
                </div>
              </div>

              <div className="space-y-4">
                <div className="h-6 w-full bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary-container relative"
                    style={{ width: `${pct}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20" />
                  </div>
                </div>
                <div className="flex justify-between font-label-md text-label-md text-on-surface-variant">
                  <span>Started with {formatEUR(goal.startedWith)}</span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary-container" />
                    {formatEUR(remaining)} more to go
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-md pt-xl border-t border-slate-100">
                <div>
                  <p className="font-body-sm text-body-sm text-on-primary-container">
                    Avg. monthly
                  </p>
                  <p className="font-financial-data text-financial-data text-primary">
                    {formatEUR(goal.monthlyAverage)}
                  </p>
                </div>
                <div>
                  <p className="font-body-sm text-body-sm text-on-primary-container">
                    Total boosts
                  </p>
                  <p className="font-financial-data text-financial-data text-primary">
                    {formatEUR(goal.totalBoosts)}
                  </p>
                </div>
                <div>
                  <p className="font-body-sm text-body-sm text-on-primary-container">
                    Projected end
                  </p>
                  <p className="font-financial-data text-financial-data text-primary">
                    {projectedEndLabel ?? '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Automation */}
          <div className="md:col-span-4 space-y-gutter">
            <div className="bg-white rounded-2xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
              <div className="flex items-center justify-between mb-md">
                <h3 className="font-h3 text-h3 text-primary">Automation</h3>
                <span className="material-symbols-outlined text-secondary">bolt</span>
              </div>
              <div className="space-y-sm">
                <div className="p-md rounded-xl bg-surface-container-low border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-secondary">
                        change_circle
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-financial-data text-financial-data text-primary">
                        Round-ups
                      </p>
                      <p className="font-body-sm text-body-sm text-on-primary-container truncate">
                        {roundUpsOn
                          ? `Active · ${goal.automations?.roundUps.multiplier ?? 1}x multiplier`
                          : 'Inactive'}
                      </p>
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={roundUpsOn}
                    onClick={() => setRoundUpsOn(v => !v)}
                    className={
                      'w-10 h-6 rounded-full relative transition-colors shrink-0 ' +
                      (roundUpsOn ? 'bg-secondary' : 'bg-surface-container-highest')
                    }
                  >
                    <span
                      className={
                        'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
                        (roundUpsOn ? 'left-[18px]' : 'left-0.5')
                      }
                    />
                  </button>
                </div>

                <div className="p-md rounded-xl bg-surface-container-low border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-secondary">
                        calendar_today
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-financial-data text-financial-data text-primary">
                        Recurring
                      </p>
                      <p className="font-body-sm text-body-sm text-on-primary-container truncate">
                        {recurringOn && goal.automations?.recurring
                          ? `${formatEUR(goal.automations.recurring.amount)} · ${goal.automations.recurring.frequency}`
                          : 'Paused'}
                      </p>
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={recurringOn}
                    onClick={() => setRecurringOn(v => !v)}
                    className={
                      'w-10 h-6 rounded-full relative transition-colors shrink-0 ' +
                      (recurringOn ? 'bg-secondary' : 'bg-surface-container-highest')
                    }
                  >
                    <span
                      className={
                        'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
                        (recurringOn ? 'left-[18px]' : 'left-0.5')
                      }
                    />
                  </button>
                </div>
              </div>
              <button
                onClick={comingSoon('Manage automation')}
                className="w-full mt-md py-sm font-label-md text-label-md text-secondary border border-secondary/20 rounded-xl hover:bg-secondary/5 transition-colors uppercase tracking-widest"
              >
                Manage rules
              </button>
            </div>

            {/* Milestone / tip card */}
            <div className="bg-primary-container text-white rounded-2xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.12)] relative overflow-hidden">
              <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-secondary-container/20 rounded-full blur-2xl" />
              <div className="relative z-10">
                <span className="material-symbols-outlined text-secondary-fixed mb-2">
                  tips_and_updates
                </span>
                <h4 className="font-h3 text-h3 text-white mb-1">Next milestone</h4>
                <p className="font-body-sm text-body-sm text-on-primary-container">
                  You&apos;re {Math.max(0, 75 - Math.round(pct))}% away from 75% completion.
                  Keep the pace and hit your goal before the deadline.
                </p>
              </div>
            </div>
          </div>

          {/* Recent deposits */}
          <div className="md:col-span-12 bg-white rounded-2xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="flex items-center justify-between mb-lg">
              <h3 className="font-h3 text-h3 text-primary">Recent deposits</h3>
              <button
                onClick={comingSoon('Full history')}
                className="text-secondary font-label-md text-label-md hover:underline"
              >
                View full history
              </button>
            </div>

            {activity.length === 0 ? (
              <p className="text-body-sm text-outline">No deposits for this goal yet.</p>
            ) : (
              <div className="divide-y divide-surface-container">
                {activity.map(a => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center">
                        <span className="material-symbols-outlined text-secondary">
                          savings
                        </span>
                      </div>
                      <div>
                        <p className="font-financial-data text-financial-data text-primary">
                          {a.type}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {a.date.toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="font-financial-data text-financial-data text-secondary">
                      + {formatEUR(a.amount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Nav (mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-16 px-4 bg-white border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[12px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[12px] font-medium">Payments</span>
        </button>
        <button
          onClick={onBackToList}
          className="flex flex-col items-center justify-center text-primary-container font-bold active:scale-90 transition-transform duration-150"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            savings
          </span>
          <span className="text-[12px] font-medium">Savings</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">support_agent</span>
          <span className="text-[12px] font-medium">Support</span>
        </button>
      </nav>
    </div>
  );
}
