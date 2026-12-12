'use client';

import { PiggyBank, TrendingUp } from 'lucide-react';
import { formatNairaWhole } from '@/lib/format';
import type { CategoryTotal } from '@/lib/insights';

/** The places that took the most money in the range. */
export function TopMerchants({ categories, title }: { categories: CategoryTotal[]; title: string }) {
  const merchants = categories
    .flatMap(c => c.merchants.map(m => ({ ...m, category: c.category })))
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);
  const initialsOf = (name: string) =>
    name
      .replace(/^Transfer to /, '')
      .split(' ')
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  return (
    <section aria-label={title} className="tw-enter rounded-2xl border border-line bg-card p-5" style={{ animationDelay: '160ms' }}>
      <h2 className="font-heading text-headline-sm text-ink">{title}</h2>
      {merchants.length === 0 ? (
        <p className="mt-3 text-body-md text-ink-muted">No spending in this period yet.</p>
      ) : (
        <ol className="mt-2 divide-y divide-line">
          {merchants.map(m => (
            <li key={m.name} className="flex items-center gap-3 py-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-label-md text-ink">
                {initialsOf(m.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-lg text-ink">{m.name}</span>
                <span className="block text-body-sm text-ink-muted">
                  {m.count} {m.category === 'transport' ? (m.count === 1 ? 'ride' : 'rides') : m.count === 1 ? 'payment' : 'payments'}
                </span>
              </span>
              <span className="text-label-lg tabular-nums text-ink">{formatNairaWhole(m.total)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/**
 * A suggestion from the comparison with the previous period: spending less
 * means room to save; spending more points at the budget.
 */
export function SavingsNudge({
  total,
  previousTotal,
  versus,
  onSave,
  onReviewBudget,
}: {
  total: number;
  previousTotal: number;
  /** "last month", "the previous 3 months", ... */
  versus: string;
  onSave: () => void;
  onReviewBudget: () => void;
}) {
  if (previousTotal <= 0) return null;
  const change = (total - previousTotal) / previousTotal;
  const pct = Math.abs(Math.round(change * 100));
  const spendingLess = change < 0;
  // Suggest saving about half of what was not spent, in ₦5,000 steps.
  const suggestion = Math.max(5000, Math.round((previousTotal - total) / 2 / 5000) * 5000);

  return (
    <section
      aria-label="Suggestion"
      className={`tw-enter rounded-2xl border p-5 ${spendingLess ? 'border-teal/30 bg-secondary-container/40' : 'border-saffron/40 bg-tertiary-fixed/40'}`}
      style={{ animationDelay: '200ms' }}
    >
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petrol text-white">
          {spendingLess ? <PiggyBank size={22} strokeWidth={1.75} /> : <TrendingUp size={22} strokeWidth={1.75} />}
        </span>
        <p className="text-body-lg text-ink">
          {spendingLess ? (
            <>
              You&apos;re spending {pct}% less than {versus}. Moving <strong className="font-semibold">{formatNairaWhole(suggestion)}</strong> to
              savings keeps you on track.
            </>
          ) : (
            <>
              You&apos;re spending {pct}% more than {versus}. Check your budget so the rest of the month doesn&apos;t run short.
            </>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={spendingLess ? onSave : onReviewBudget}
        className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-full bg-petrol text-label-lg text-white outline-none transition hover:bg-primary active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      >
        {spendingLess ? 'Move to savings' : 'Review budget'}
      </button>
    </section>
  );
}
