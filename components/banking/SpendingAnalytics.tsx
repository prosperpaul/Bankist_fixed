import type { Account } from '@/lib/types';
import { formatEUR, formatEURCompact } from '@/lib/format';
import { getTransactionMeta } from '@/lib/data';

interface SpendingAnalyticsProps {
  account: Account;
}

const categoryConfig = [
  { key: 'food', label: 'Food & Drinks', color: '#006b5a' },
  { key: 'shopping', label: 'Shopping', color: '#0a2540' },
  { key: 'transport', label: 'Transport', color: '#55fcda' },
  { key: 'entertainment', label: 'Entertainment', color: '#eebd90' },
  { key: 'bills', label: 'Bills', color: '#b0c8eb' },
  { key: 'other', label: 'Other', color: '#c4c6ce' },
] as const;

export default function SpendingAnalytics({ account }: SpendingAnalyticsProps) {
  const spendingByCategory: Record<string, number> = {};
  account.transactions.forEach((amount, i) => {
    if (amount >= 0) return;
    const meta = getTransactionMeta(amount, i);
    const cat = meta.category === 'income' || meta.category === 'transfer' ? 'other' : meta.category;
    spendingByCategory[cat] = (spendingByCategory[cat] || 0) + Math.abs(amount);
  });

  const total = Object.values(spendingByCategory).reduce((a, b) => a + b, 0);

  const breakdown = categoryConfig
    .map(c => ({ ...c, amount: spendingByCategory[c.key] || 0 }))
    .filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  let running = 0;
  const segments = breakdown.map(seg => {
    const pct = total > 0 ? (seg.amount / total) * 100 : 0;
    const segment = { ...seg, pct, offset: -running };
    running += pct;
    return segment;
  });

  return (
    <section className="lg:col-span-7 space-y-sm">
      <h3 className="font-h3 text-h3 text-primary">Spending Analytics</h3>
      <div className="bg-white p-lg rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container-highest h-full flex flex-col items-center justify-center">
        <div className="flex flex-col md:flex-row items-center gap-lg w-full">
          <div className="relative w-48 h-48 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                fill="transparent"
                r="15.915"
                stroke="#E2E8F0"
                strokeWidth="3"
              />
              {segments.map(seg => (
                <circle
                  key={seg.key}
                  cx="18"
                  cy="18"
                  fill="transparent"
                  r="15.915"
                  stroke={seg.color}
                  strokeDasharray={`${seg.pct} 100`}
                  strokeDashoffset={seg.offset}
                  strokeWidth="3"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-label-md text-outline">TOTAL</span>
              <span className="font-h3 text-h3 text-primary">{formatEURCompact(total)}</span>
            </div>
          </div>
          <div className="flex-1 grid grid-cols-1 gap-md w-full">
            {breakdown.length === 0 ? (
              <p className="text-body-sm text-outline">No spending data yet.</p>
            ) : (
              breakdown.map(c => (
                <div key={c.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-sm">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="text-body-md">{c.label}</span>
                  </div>
                  <span className="font-financial-data">{formatEUR(c.amount)}</span>
                </div>
              ))
            )}
            {breakdown.length > 0 && (
              <div className="mt-md h-1.5 w-full bg-surface-container rounded-full overflow-hidden flex">
                {breakdown.map(c => {
                  const pct = total > 0 ? (c.amount / total) * 100 : 0;
                  return (
                    <div
                      key={c.key}
                      className="h-full"
                      style={{ width: `${pct}%`, backgroundColor: c.color }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
