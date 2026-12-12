'use client';

import { useState, useSyncExternalStore } from 'react';
import { AlertTriangle, Pencil } from 'lucide-react';

import { formatNairaWhole } from '@/lib/format';
import { budgetStatus, type Spend } from '@/lib/insights';
import { Sheet } from '@/components/ui/Sheet';

const STROKE = 1.75;
export const DEFAULT_BUDGET = 550_000;

// ---- The budget, remembered in this browser per user ----
const listeners = new Set<() => void>();
const keyFor = (username: string) => `bankist:budget:${username}`;
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
export function useBudget(username: string) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(keyFor(username)), () => null);
  const budget = raw ? Number(raw) : DEFAULT_BUDGET;
  const setBudget = (value: number) => {
    localStorage.setItem(keyFor(username), String(value));
    listeners.forEach(cb => cb());
  };
  return [budget, setBudget] as const;
}

export default function BudgetCard({
  spends,
  budget,
  now,
  onEdit,
}: {
  spends: Spend[];
  budget: number;
  now: Date;
  onEdit: () => void;
}) {
  const s = budgetStatus(spends, budget, now);
  const pct = Math.round(s.used * 100);
  // The fill carries the state: petrol is fine, amber is close, red is over.
  const state = s.used > 1 ? 'over' : s.used >= 0.85 ? 'close' : 'ok';
  const fill = state === 'over' ? 'bg-danger' : state === 'close' ? 'bg-warning' : 'bg-petrol';
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
  const days = s.daysLeft === 1 ? '1 day' : `${s.daysLeft} days`;

  return (
    <section aria-label="Monthly budget" className="tw-enter rounded-2xl border border-line bg-card p-5" style={{ animationDelay: '120ms' }}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <h2 className="font-heading text-headline-sm text-ink">Monthly budget</h2>
          <button
            type="button"
            onClick={onEdit}
            aria-label="Change monthly budget"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted outline-none hover:bg-surface-container hover:text-ink focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Pencil size={18} strokeWidth={STROKE} />
          </button>
        </div>
        <p className="text-right text-label-md tabular-nums text-ink">
          {formatNairaWhole(s.spent)} <span className="text-ink-muted">/ {formatNairaWhole(budget)}</span>
        </p>
      </div>

      <div
        className="relative mt-3 h-3 rounded-full bg-petrol/10"
        role="meter"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        aria-valuetext={`${pct}% used`}
      >
        <div
          className={`h-full rounded-full transition-[width,background-color] duration-700 ease-out ${fill}`}
          style={{ width: `${Math.min(100, s.used * 100)}%` }}
        />
        {/* Where we are in the month: spending ahead of this line is running hot. */}
        <span
          className="absolute -top-1 h-5 w-0.5 rounded-full bg-ink/50"
          style={{ left: `calc(${s.monthProgress * 100}% - 1px)` }}
          title="Today"
          aria-hidden
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-body-md">
        <span className="text-ink-muted">
          {s.left >= 0 ? `${formatNairaWhole(s.left)} left for ${days}` : `${formatNairaWhole(-s.left)} over budget`}
        </span>
        <span className={`tabular-nums ${state === 'ok' ? 'text-teal' : state === 'close' ? 'text-warning' : 'text-danger'}`}>
          {pct}% used
        </span>
      </div>

      {state !== 'ok' ? (
        <p className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-body-sm ${state === 'over' ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-ink'}`}>
          <AlertTriangle size={16} strokeWidth={STROKE} className={state === 'over' ? '' : 'text-warning'} />
          {state === 'over' ? 'Over budget this month' : 'Close to your limit'}
        </p>
      ) : (
        <p className="mt-3 text-body-sm text-ink-muted">
          At this pace you&apos;ll spend about {formatNairaWhole(s.projected)} by {monthEnd}.
        </p>
      )}
    </section>
  );
}

const presets = [300_000, 450_000, 550_000, 750_000];

export function BudgetSheet({
  current,
  onClose,
  onSave,
}: {
  current: number;
  onClose: () => void;
  onSave: (value: number) => void;
}) {
  const [text, setText] = useState(String(current));
  const value = Number(text.replace(/\D/g, '')) || 0;
  const error = value < 10_000 ? 'Set a budget of at least ₦10,000' : value > 100_000_000 ? 'That budget is too large' : null;

  return (
    <Sheet label="Monthly budget" onClose={onClose}>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (!error) onSave(value);
        }}
        className="space-y-5"
      >
        <label className="block">
          <span className="mb-2 block text-label-md text-ink-muted">How much do you want to spend each month?</span>
          <span className="flex min-h-[56px] items-center gap-2 rounded-lg border border-line bg-card px-4 focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/20">
            <span className="text-headline-sm text-ink-muted">₦</span>
            <input
              autoFocus
              inputMode="numeric"
              value={value ? value.toLocaleString('en-NG') : ''}
              onChange={e => setText(e.target.value)}
              aria-invalid={!!error}
              aria-describedby="budget-error"
              className="w-full bg-transparent font-heading text-headline-md tabular-nums text-ink outline-none"
            />
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          {presets.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setText(String(p))}
              aria-pressed={value === p}
              className={`min-h-[44px] rounded-full border px-4 text-label-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
                value === p ? 'border-petrol bg-petrol text-white' : 'border-line text-ink hover:bg-surface-container'
              }`}
            >
              {formatNairaWhole(p)}
            </button>
          ))}
        </div>

        <p id="budget-error" className="min-h-[20px] text-body-sm text-danger">
          {text !== '' && error}
        </p>

        <button
          type="submit"
          disabled={!!error}
          className="min-h-[52px] w-full rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50"
        >
          Save budget
        </button>
      </form>
    </Sheet>
  );
}
