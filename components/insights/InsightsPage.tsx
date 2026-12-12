'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

import type { Account } from '@/lib/types';
import { formatNaira, formatNairaWhole } from '@/lib/format';
import { useCategoryOverrides } from '@/lib/categoryOverrides';
import { getSpending, ranges, summarize, type Range } from '@/lib/insights';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import SpendingChart from './SpendingChart';
import BudgetCard, { BudgetSheet, useBudget } from './BudgetCard';
import CategoryBreakdown from './CategoryBreakdown';

const STROKE = 1.75;

const titles: Record<Range, { total: string; versus: string }> = {
  month: { total: 'Total spent this month', versus: 'vs last month' },
  '3m': { total: 'Total spent in the last 3 months', versus: 'vs previous 3 months' },
  '6m': { total: 'Total spent in the last 6 months', versus: 'vs previous 6 months' },
  '1y': { total: 'Total spent in the last 12 months', versus: 'vs previous year' },
};

export default function InsightsPage({
  currentAccount,
  timer = 300,
  onNavigate,
  onSeeTransactions,
  initialRange = 'month',
}: {
  currentAccount: Account;
  timer?: number;
  onNavigate: (target: NavTarget) => void;
  onSeeTransactions?: () => void;
  initialRange?: Range;
}) {
  const { toast, show, clear } = useToast();
  const [range, setRange] = useState<Range>(initialRange);
  const [editingBudget, setEditingBudget] = useState(false);
  const [now] = useState(() => new Date());
  const overrides = useCategoryOverrides(currentAccount.username);
  const [budget, setBudget] = useBudget(currentAccount.username);

  const spends = useMemo(() => getSpending(currentAccount, overrides, now), [currentAccount, overrides, now]);
  const summary = useMemo(() => summarize(spends, range, now), [spends, range, now]);

  const change = summary.previousTotal > 0 ? (summary.total - summary.previousTotal) / summary.previousTotal : null;
  const rangeIndex = ranges.findIndex(r => r.id === range);

  return (
    <div className="min-h-screen bg-canvas pb-28">
      <AppHeader ownerName={currentAccount.owner} title="Insights" onBell={() => show('You have no new notifications')} />

      <main className="mx-auto max-w-[28rem] space-y-4 px-4 pt-4 lg:max-w-[40rem]">
        {/* Range switch: the petrol pill slides to the chosen range */}
        <div role="tablist" aria-label="Time range" className="relative grid grid-cols-4 rounded-full border border-line bg-card p-1">
          <span
            aria-hidden
            className="absolute bottom-1 top-1 rounded-full bg-petrol transition-transform duration-300 ease-out"
            style={{ width: 'calc((100% - 0.5rem) / 4)', left: '0.25rem', transform: `translateX(${rangeIndex * 100}%)` }}
          />
          {ranges.map(r => (
            <button
              key={r.id}
              role="tab"
              type="button"
              aria-selected={range === r.id}
              onClick={() => setRange(r.id)}
              className={`relative z-10 min-h-[44px] rounded-full px-1 text-label-md outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-teal ${
                range === r.id ? 'text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Total and the chart. Keyed by range so the bars grow again on change. */}
        <section key={range} aria-label="Spending over time" className="tw-enter rounded-2xl border border-line bg-card p-5">
          <p className="text-body-md text-ink-muted">{titles[range].total}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="font-heading text-display-lg leading-tight text-ink">{formatNaira(summary.total)}</p>
            {change !== null && (
              <span
                className={`flex items-center gap-1 rounded-full px-3 py-1 text-label-md ${
                  change <= 0 ? 'bg-secondary-container text-on-secondary-fixed-variant' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                }`}
                aria-label={`${Math.abs(Math.round(change * 100))}% ${change <= 0 ? 'less' : 'more'} than ${titles[range].versus.replace('vs ', '')} (${formatNairaWhole(summary.previousTotal)})`}
              >
                {change <= 0 ? <ArrowDown size={14} strokeWidth={STROKE} /> : <ArrowUp size={14} strokeWidth={STROKE} />}
                {Math.abs(Math.round(change * 100))}% {titles[range].versus}
              </span>
            )}
          </div>
          <div className="mt-6">
            <SpendingChart buckets={summary.buckets} />
          </div>
        </section>

        <BudgetCard spends={spends} budget={budget} now={now} onEdit={() => setEditingBudget(true)} />

        <CategoryBreakdown
          key={`cat-${range}`}
          categories={summary.categories}
          total={summary.total}
          onSeeTransactions={onSeeTransactions}
        />
      </main>

      {editingBudget && (
        <BudgetSheet
          current={budget}
          onClose={() => setEditingBudget(false)}
          onSave={value => {
            setBudget(value);
            setEditingBudget(false);
            show(`Monthly budget set to ${formatNairaWhole(value)}`);
          }}
        />
      )}

      <AppNav active="analytics" timer={timer} onNavigate={onNavigate} />
      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
