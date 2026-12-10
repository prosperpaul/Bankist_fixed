import type { Budget } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface BudgetsCardProps {
  budgets: Budget[];
  savingsMessage?: string;
}

export default function BudgetsCard({
  budgets,
  savingsMessage = "You're on track to save €240 more than last month!",
}: BudgetsCardProps) {
  return (
    <section className="lg:col-span-7 bg-white rounded-xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
      <div className="flex justify-between items-center mb-xl">
        <h3 className="text-h3 font-h3 text-primary">Monthly Budgets</h3>
        <button className="text-secondary font-semibold text-body-sm hover:underline">
          Edit Budgets
        </button>
      </div>
      <div className="space-y-lg">
        {budgets.map(b => {
          const pct = Math.min(100, (b.spent / b.limit) * 100);
          const over = b.spent > b.limit;
          return (
            <div key={b.id}>
              <div className="flex justify-between mb-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">{b.icon}</span>
                  <span className="text-body-md font-semibold text-primary">{b.category}</span>
                </div>
                <span className="text-body-sm text-outline">
                  <span className="text-primary font-bold">{formatEUR(b.spent)}</span> /{' '}
                  {formatEUR(b.limit)}
                </span>
              </div>
              <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                <div
                  className={'h-full rounded-full ' + (over ? 'bg-error' : 'bg-secondary')}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}

        <div className="pt-md">
          <div className="bg-secondary-container/10 border border-secondary-container/30 rounded-lg p-md flex items-center gap-md">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-secondary-container">
                tips_and_updates
              </span>
            </div>
            <div className="flex-1">
              <p className="text-body-sm font-semibold text-primary">Saving Insight</p>
              <p className="text-body-sm text-outline">{savingsMessage}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
