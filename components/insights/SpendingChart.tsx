'use client';

import { useState } from 'react';
import { formatNairaCompact, formatNairaWhole } from '@/lib/format';
import type { Bucket } from '@/lib/insights';

/**
 * Columns of money spent per week (this month) or per month. The highest
 * bucket is saffron and today's bucket teal; a legend says so, so colour is
 * never the only clue. Tap or hover a column to read its amount.
 */
export default function SpendingChart({ buckets }: { buckets: Bucket[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const max = Math.max(...buckets.map(b => b.total), 1);
  const highest = buckets.reduce((best, b, i) => (!b.future && b.total > buckets[best].total ? i : best), 0);
  // One value label at a time: the column being read, else the highest.
  const labelled = hovered ?? selected ?? highest;
  const many = buckets.length > 6;
  const barWidth = many ? 'max-w-[18px]' : buckets.length > 4 ? 'max-w-[32px]' : 'max-w-[48px]';
  const hasCurrent = buckets.some((b, i) => b.current && i !== highest);
  const read = buckets[labelled];

  return (
    <div>
      <div className="relative h-44 border-b border-line" onMouseLeave={() => setHovered(null)}>
        <div className="grid h-full items-end gap-1" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}>
          {buckets.map((b, i) => {
            const color = i === highest && b.total > 0 ? 'bg-saffron' : b.current ? 'bg-teal' : 'bg-petrol';
            // Leave room above the tallest column for its label.
            const height = b.future ? 0 : Math.max(3, (b.total / max) * 82);
            const isRead = i === labelled;
            return (
              <button
                key={b.label + i}
                type="button"
                onClick={() => setSelected(i === selected ? null : i)}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                aria-pressed={selected === i}
                aria-label={
                  b.future ? `${b.label}, ${b.detail}: not started` : `${b.label}, ${b.detail}: ${formatNairaWhole(b.total)} spent`
                }
                className="group relative flex h-full flex-col items-center justify-end rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                {isRead && !b.future && (
                  <span
                    className={`tw-toast mb-1.5 whitespace-nowrap rounded-md text-label-sm font-semibold tabular-nums text-ink ${
                      i === highest && !many ? 'bg-tertiary-fixed px-2 py-0.5' : ''
                    }`}
                  >
                    {formatNairaCompact(b.total)}
                  </span>
                )}
                {b.future ? (
                  <span className="mb-0 block h-2 w-full rounded-t border border-b-0 border-dashed border-line" style={{ maxWidth: many ? 18 : 48 }} />
                ) : (
                  <span
                    className={`tw-bar block w-full ${barWidth} rounded-t-md transition-[height,opacity] duration-500 ${color} ${
                      labelled !== i && (hovered !== null || selected !== null) ? 'opacity-60' : ''
                    }`}
                    style={{ height: `${height}%`, animationDelay: `${120 + i * (many ? 30 : 70)}ms` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Axis labels */}
      <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }} aria-hidden>
        {buckets.map((b, i) => (
          <span
            key={b.label + i}
            className={`text-center ${many ? 'text-[10px] tracking-tight' : 'text-label-md'} ${
              i === labelled ? 'font-semibold text-ink' : b.future ? 'text-ink-muted/60' : 'text-ink-muted'
            }`}
          >
            {b.label}
          </span>
        ))}
      </div>

      {/* What the reader is looking at, plus the colour key */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-body-sm text-ink-muted" aria-live="polite">
          <span className="font-semibold text-ink">{read.label}</span> · {read.detail}
          {!read.future && <> · {formatNairaWhole(read.total)}</>}
          {read.current && ' so far'}
        </p>
        <div className="flex items-center gap-3 text-label-sm text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-saffron" /> Highest
          </span>
          {hasCurrent && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal" /> In progress
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
