'use client';

import { useState } from 'react';
import { ChevronDown, PieChart } from 'lucide-react';

import { formatNairaWhole } from '@/lib/format';
import type { CategoryTotal } from '@/lib/insights';
import type { TransactionCategory } from '@/lib/types';
import { categoryColors, categoryIcons, categoryLabels, spendingOrder } from '@/components/ui/categories';

const STROKE = 1.75;
const pct = (share: number) => `${Math.round(share * 100)}%`;

/** Categories outside the chart's fixed order (e.g. "income") count as "other". */
const slotOf = (c: TransactionCategory): TransactionCategory => (spendingOrder.includes(c) ? c : 'other');

export default function CategoryBreakdown({
  categories,
  total,
  onSeeTransactions,
}: {
  categories: CategoryTotal[];
  total: number;
  onSeeTransactions?: () => void;
}) {
  const [open, setOpen] = useState<TransactionCategory | null>(null);

  // The stacked bar keeps one order (food, shopping, ...) so neighbouring
  // colours are always the pairs that were checked for colour blindness.
  const segments = spendingOrder
    .map(slot => ({
      slot,
      total: categories.filter(c => slotOf(c.category) === slot).reduce((s, c) => s + c.total, 0),
    }))
    .filter(s => s.total > 0);

  return (
    <section aria-label="Spending by category" className="tw-enter rounded-2xl border border-line bg-card p-5" style={{ animationDelay: '180ms' }}>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-headline-sm text-ink">Spending by category</h2>
        <span className="text-label-md text-teal">
          {categories.length} {categories.length === 1 ? 'category' : 'categories'}
        </span>
      </div>

      {categories.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <PieChart size={28} strokeWidth={STROKE} className="text-ink-muted" />
          <p className="text-body-md text-ink-muted">No spending in this period yet.</p>
        </div>
      ) : (
        <>
          <div
            className="mt-4 flex h-2.5 gap-[2px] overflow-hidden rounded-full"
            role="img"
            aria-label={categories.map(c => `${categoryLabels[c.category]} ${pct(c.share)}`).join(', ')}
          >
            {segments.map(s => (
              <span
                key={s.slot}
                title={`${categoryLabels[s.slot]}: ${formatNairaWhole(s.total)}`}
                className="h-full transition-[flex-grow] duration-700 ease-out"
                style={{ flexGrow: s.total, flexBasis: 0, backgroundColor: categoryColors[s.slot] }}
              />
            ))}
          </div>

          <ul className="mt-2">
            {categories.map((c, i) => {
              const Icon = categoryIcons[c.category];
              const color = categoryColors[slotOf(c.category)];
              const isOpen = open === c.category;
              return (
                <li key={c.category} className="tw-enter border-b border-line last:border-b-0" style={{ animationDelay: `${220 + i * 40}ms` }}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : c.category)}
                    aria-expanded={isOpen}
                    className="flex min-h-[64px] w-full items-center gap-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-teal"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink"
                      style={{ backgroundColor: `${color}26` }}
                    >
                      <Icon size={20} strokeWidth={STROKE} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-lg text-ink">{categoryLabels[c.category]}</span>
                      <span className="flex items-center gap-1.5 text-body-sm text-ink-muted">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                        {pct(c.share)} · {c.count} {c.count === 1 ? 'payment' : 'payments'}
                      </span>
                    </span>
                    <span className="text-right text-label-lg tabular-nums text-ink">{formatNairaWhole(c.total)}</span>
                    <ChevronDown
                      size={18}
                      strokeWidth={STROKE}
                      className={`shrink-0 text-ink-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* Where the money in this category went */}
                  <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden" inert={!isOpen}>
                      <ul className="mb-3 ml-14 space-y-2 rounded-xl bg-surface-container-low p-3">
                        {c.merchants.slice(0, 3).map(m => (
                          <li key={m.name} className="flex items-center justify-between gap-3 text-body-md">
                            <span className="min-w-0 truncate text-ink">
                              {m.name} <span className="text-ink-muted">×{m.count}</span>
                            </span>
                            <span className="tabular-nums text-ink">{formatNairaWhole(m.total)}</span>
                          </li>
                        ))}
                        {c.merchants.length > 3 && (
                          <li className="text-body-sm text-ink-muted">
                            and {c.merchants.length - 3} more {c.merchants.length - 3 === 1 ? 'place' : 'places'}
                          </li>
                        )}
                        {onSeeTransactions && (
                          <li>
                            <button
                              type="button"
                              onClick={onSeeTransactions}
                              className="min-h-[36px] text-label-md text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal"
                            >
                              See transactions
                            </button>
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="sr-only">Total {formatNairaWhole(total)}</p>
        </>
      )}
    </section>
  );
}
