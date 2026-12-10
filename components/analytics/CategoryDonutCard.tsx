import type { Account } from '@/lib/types';
import { formatEURCompact } from '@/lib/format';
import { getTransactionMeta } from '@/lib/data';

interface CategoryDonutCardProps {
  account: Account;
}

const categoryConfig = [
  { key: 'bills', label: 'Housing', color: '#0a2540' },
  { key: 'food', label: 'Food & Drink', color: '#006b5a' },
  { key: 'shopping', label: 'Shopping', color: '#55fcda' },
  { key: 'transport', label: 'Transport', color: '#d2e4ff' },
  { key: 'entertainment', label: 'Entertainment', color: '#768dad' },
  { key: 'other', label: 'Other', color: '#c4c6ce' },
] as const;

export default function CategoryDonutCard({ account }: CategoryDonutCardProps) {
  const byCategory: Record<string, number> = {};
  account.transactions.forEach((amount, i) => {
    if (amount >= 0) return;
    const meta = getTransactionMeta(amount, i);
    const cat =
      meta.category === 'income' || meta.category === 'transfer' ? 'other' : meta.category;
    byCategory[cat] = (byCategory[cat] || 0) + Math.abs(amount);
  });

  const total = Object.values(byCategory).reduce((a, b) => a + b, 0);
  const breakdown = categoryConfig
    .map(c => ({ ...c, amount: byCategory[c.key] || 0 }))
    .filter(c => c.amount > 0);

  let running = 0;
  const segments = breakdown.map(seg => {
    const pct = total > 0 ? (seg.amount / total) * 100 : 0;
    const out = { ...seg, pct, offset: -running };
    running += pct;
    return out;
  });

  return (
    <section className="lg:col-span-5 bg-white rounded-xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 flex flex-col">
      <h3 className="text-h3 font-h3 text-primary mb-xl">Spending by Category</h3>
      <div className="flex-1 flex flex-col items-center justify-center gap-xl">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" fill="transparent" r="15.9" stroke="#f5f3f6" strokeWidth="3.5" />
            {segments.map(seg => (
              <circle
                key={seg.key}
                cx="18"
                cy="18"
                fill="transparent"
                r="15.9"
                stroke={seg.color}
                strokeDasharray={`${seg.pct} 100`}
                strokeDashoffset={seg.offset}
                strokeWidth="3.5"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-label-md font-label-md text-outline">Total</span>
            <span className="text-h3 font-h3 font-bold text-primary">
              {formatEURCompact(total)}
            </span>
          </div>
        </div>
        <div className="w-full grid grid-cols-2 gap-y-3 gap-x-4">
          {breakdown.length === 0 ? (
            <p className="col-span-2 text-body-sm text-outline text-center">
              No spending yet.
            </p>
          ) : (
            breakdown.map(c => (
              <div key={c.key} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                <span className="text-body-sm text-on-surface">{c.label}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
