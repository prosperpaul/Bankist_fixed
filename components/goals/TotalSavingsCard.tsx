import type { Goal } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface TotalSavingsCardProps {
  goals: Goal[];
}

export default function TotalSavingsCard({ goals }: TotalSavingsCardProps) {
  const total = goals.reduce((s, g) => s + g.current, 0);
  const target = goals.reduce((s, g) => s + g.target, 0);
  const pct = target > 0 ? Math.min(100, (total / target) * 100) : 0;

  return (
    <div className="md:col-span-4 bg-primary-container text-on-primary-container rounded-2xl p-8 shadow-[0_12px_24px_rgba(10,37,64,0.08)] flex flex-col justify-between overflow-hidden relative">
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
      <div className="relative z-10">
        <span className="material-symbols-outlined text-secondary-fixed text-4xl mb-4">
          account_balance_wallet
        </span>
        <h3 className="font-h3 text-h3 text-white mb-2">Total Savings</h3>
        <p className="font-display text-4xl font-bold text-white tracking-tight">
          {formatEUR(total)}
        </p>
      </div>
      <div className="mt-8 relative z-10">
        <div className="flex justify-between items-end mb-2">
          <span className="font-label-md text-label-md text-on-primary-container">
            Overall progress
          </span>
          <span className="font-label-md text-label-md text-white">{Math.round(pct)}%</span>
        </div>
        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-secondary-fixed h-full rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
