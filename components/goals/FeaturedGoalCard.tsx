'use client';

import type { Goal } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface FeaturedGoalCardProps {
  goal: Goal;
  onClick: () => void;
}

export default function FeaturedGoalCard({ goal, onClick }: FeaturedGoalCardProps) {
  const pct = Math.min(100, (goal.current / goal.target) * 100);
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const deadlineLabel = goal.deadline.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left md:col-span-8 bg-white rounded-2xl p-8 shadow-[0_12px_24px_rgba(10,37,64,0.08)] relative overflow-hidden group active:scale-[0.99] transition-transform"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-secondary-fixed/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-secondary-fixed/20 transition-colors" />
      <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
        <div className="relative shrink-0">
          <svg className="w-48 h-48 -rotate-90">
            <circle
              cx="96"
              cy="96"
              fill="transparent"
              r={radius}
              stroke="#e3e2e5"
              strokeWidth="12"
            />
            <circle
              cx="96"
              cy="96"
              fill="transparent"
              r={radius}
              stroke="#006b5a"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              strokeWidth="12"
              style={{ transition: 'stroke-dashoffset 0.35s' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-display text-primary">{Math.round(pct)}%</span>
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
              Completed
            </span>
          </div>
        </div>

        <div className="flex-grow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-secondary-container rounded-lg">
              <span className="material-symbols-outlined text-on-secondary-container">
                {goal.icon}
              </span>
            </div>
            <h2 className="font-h2 text-h2 text-primary">{goal.name}</h2>
          </div>
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-1">
                Current balance
              </p>
              <p className="font-financial-data text-2xl font-semibold text-primary">
                {formatEUR(goal.current)}
              </p>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-1">
                Target goal
              </p>
              <p className="font-financial-data text-2xl font-semibold text-on-surface-variant">
                {formatEUR(goal.target)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-surface rounded-xl">
            <span className="material-symbols-outlined text-secondary">event</span>
            <div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Deadline:{' '}
                <span className="text-primary font-semibold">{deadlineLabel}</span>
              </p>
              {goal.projectedEnd && (
                <p className="font-label-md text-label-md text-secondary">
                  On track to finish early
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
