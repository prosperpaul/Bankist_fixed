'use client';

import type { Goal } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface GoalCardProps {
  goal: Goal;
  onClick: () => void;
}

export default function GoalCard({ goal, onClick }: GoalCardProps) {
  const pct = Math.min(100, (goal.current / goal.target) * 100);
  const isCompleted = goal.completed;

  return (
    <button
      type="button"
      onClick={onClick}
      className="md:col-span-6 lg:col-span-4 text-left bg-white rounded-2xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)] border-2 border-transparent hover:border-secondary-fixed/30 transition-all active:scale-[0.99]"
    >
      <div className="flex justify-between items-start mb-6">
        <div
          className={
            'p-3 rounded-2xl ' +
            (isCompleted ? 'bg-tertiary-fixed' : 'bg-secondary-container')
          }
        >
          <span
            className={
              'material-symbols-outlined ' +
              (isCompleted ? 'text-on-tertiary-fixed' : 'text-on-secondary-container')
            }
          >
            {goal.icon}
          </span>
        </div>
        {isCompleted ? (
          <span className="bg-secondary-fixed/20 px-3 py-1 rounded-full text-[10px] font-bold text-on-secondary-fixed-variant uppercase tracking-tighter">
            Completed
          </span>
        ) : goal.monthsLeft ? (
          <span className="bg-surface-container-low px-3 py-1 rounded-full text-[10px] font-bold text-primary uppercase tracking-tighter">
            {goal.monthsLeft} Months Left
          </span>
        ) : null}
      </div>
      <h3 className="font-h3 text-h3 text-primary mb-1">{goal.name}</h3>
      {goal.description && (
        <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
          {goal.description}
        </p>
      )}
      <div className="space-y-4">
        <div className="flex justify-between font-financial-data text-financial-data">
          <span className="text-on-surface-variant">Saved</span>
          <span className="text-primary">
            {formatEUR(goal.current)} / {formatEUR(goal.target)}
          </span>
        </div>
        <div className="w-full bg-surface-container-low h-3 rounded-full overflow-hidden">
          <div
            className={
              'h-full rounded-full ' + (isCompleted ? 'bg-secondary' : 'bg-secondary-fixed')
            }
            style={{ width: `${pct}%` }}
          />
        </div>
        {isCompleted ? (
          <div className="flex items-center gap-2 text-on-tertiary-fixed-variant font-label-md text-label-md bg-tertiary-fixed/20 p-2 rounded-lg">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              check_circle
            </span>
            <span>Full safety net achieved</span>
          </div>
        ) : goal.savedThisMonth ? (
          <div className="flex items-center gap-2 text-on-secondary-fixed-variant font-label-md text-label-md bg-secondary-fixed/10 p-2 rounded-lg">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              trending_up
            </span>
            <span>{formatEUR(goal.savedThisMonth)} saved this month</span>
          </div>
        ) : null}
      </div>
    </button>
  );
}
