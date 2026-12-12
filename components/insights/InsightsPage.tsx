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
import { SavingsNudge, TopMerchants } from './InsightsExtras';

const STROKE = 1.75;

const titles: Record<Range, { total: string; versus: string; than: string; merchants: string }> = {
  month: { total: 'Total spent this month', versus: 'vs last month', than: 'last month', merchants: 'Top merchants this month' },
  '3m': { total: 'Total spent in the last 3 months', versus: 'vs previous 3 months', than: 'the 3 months before', merchants: 'Top merchants, 3 months' },
  '6m': { total: 'Total spent in the last 6 months', versus: 'vs previous 6 months', than: 'the 6 months before', merchants: 'Top merchants, 6 months' },
  '1y': { total: 'Total spent in the last 12 months', versus: 'vs previous year', than: 'the year before', merchants: 'Top merchants this year' },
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
    <div className="min-h-screen bg-canvas pb-28 lg:pb-12 lg:pl-64">
      <AppHeader
        ownerName={currentAccount.owner}
        title="Insights"
        onBell={() => show('You have no new notifications')}
        onNavigate={onNavigate}
        searchPlaceholder="Search merchants or transactions…"
      />

      <main className="mx-auto max-w-[28rem] space-y-4 px-4 pt-4 lg:max-w-[76rem] lg:space-y-6 lg:px-8 lg:pt-8">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-6">
          <div className="hidden lg:block">
            <h1 className="font-heading text-headline-lg text-ink">Insights &amp; analytics</h1>
            <p className="mt-1 text-body-lg text-ink-muted">Your spending patterns, monthly budget and where the money goes.</p>
          </div>
        {/* Range switch: the petrol pill slides to the chosen range */}
        <div role="tablist" aria-label="Time range" className="relative grid shrink-0 grid-cols-4 rounded-full border border-line bg-card p-1 lg:w-[30rem]">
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

        </div>

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6">
          <div className="contents lg:flex lg:flex-col lg:gap-6">
        {/* Total and the chart. Keyed by range so the bars grow again on change. */}
        <section key={range} aria-label="Spending over time" className="tw-enter order-1 rounded-2xl border border-line bg-card p-5 lg:p-6">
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

            <div className="order-3">
              <CategoryBreakdown
                key={`cat-${range}`}
                categories={summary.categories}
                total={summary.total}
                onSeeTransactions={onSeeTransactions}
              />
            </div>
          </div>

          {/* Right column on desktop; on phones these fall in between by `order` */}
          <div className="contents lg:flex lg:flex-col lg:gap-6">
            <div className="order-2">
              <BudgetCard spends={spends} budget={budget} now={now} onEdit={() => setEditingBudget(true)} />
            </div>
            <div className="order-4">
              <TopMerchants key={`top-${range}`} categories={summary.categories} title={titles[range].merchants} />
            </div>
            <div className="order-5">
              <SavingsNudge
                total={summary.total}
                previousTotal={summary.previousTotal}
                versus={titles[range].than}
                onSave={() => onNavigate('goals')}
                onReviewBudget={() => setEditingBudget(true)}
              />
            </div>
          </div>
        </div>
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

      <AppNav active="analytics" ownerName={currentAccount.owner} timer={timer} onNavigate={onNavigate} />
      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
