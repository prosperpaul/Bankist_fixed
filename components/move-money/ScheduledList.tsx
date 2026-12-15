'use client';

import { Building2, Zap } from 'lucide-react';
import { scheduledPayments } from '@/lib/data';
import { formatNaira } from '@/lib/format';
import { STROKE } from './shared';

/** Regular payments with an Auto-pay / Paused switch each. */
export default function ScheduledList({
  autopay,
  onToggle,
  bare = false,
}: {
  autopay: Record<string, boolean>;
  onToggle: (id: string, name: string, on: boolean) => void;
  /** No card frame (when it sits inside one already). */
  bare?: boolean;
}) {
  return (
    <ul className={`divide-y divide-line ${bare ? '' : 'overflow-hidden rounded-2xl border border-line bg-card'}`}>
      {scheduledPayments.map(p => {
        const Icon = p.icon === 'home' ? Building2 : Zap;
        const on = autopay[p.id];
        return (
          <li key={p.id} className={`flex items-center gap-3 ${bare ? 'py-3' : 'p-4'}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-teal">
              <Icon size={20} strokeWidth={STROKE} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-label-lg text-ink">{p.name}</span>
              <span className="block text-body-sm text-ink-muted">{p.schedule}</span>
            </span>
            <span className="text-right">
              <span className="block text-label-lg tabular-nums text-ink">{formatNaira(p.amount)}</span>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(p.id, p.name.split(' ·')[0], !on)}
                className={`text-body-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal ${on ? 'text-teal' : 'text-warning'}`}
              >
                {on ? 'Auto-pay' : 'Paused'}
              </button>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
