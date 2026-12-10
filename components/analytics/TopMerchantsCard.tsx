import type { MerchantStat } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface TopMerchantsCardProps {
  merchants: MerchantStat[];
}

const palette = [
  'bg-primary-container text-white',
  'bg-secondary text-white',
  'bg-secondary-container text-on-secondary-container',
  'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  'bg-primary-fixed text-primary-container',
];

export default function TopMerchantsCard({ merchants }: TopMerchantsCardProps) {
  const maxTotal = merchants[0]?.total ?? 1;

  return (
    <section className="mt-lg">
      <div className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 overflow-hidden">
        <div className="p-xl border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-h3 font-h3 text-primary">Top Merchants</h3>
          <span className="text-label-md font-label-md text-outline uppercase tracking-widest">
            This Month
          </span>
        </div>

        {merchants.length === 0 ? (
          <div className="p-xl text-center text-outline text-body-sm">
            No spending yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {merchants.map((m, i) => {
              const pct = (m.total / maxTotal) * 100;
              return (
                <div
                  key={m.name}
                  className="px-xl py-lg flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-lg min-w-0">
                    <span className="font-financial-data text-outline w-6 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div
                      className={
                        'w-12 h-12 rounded-xl flex items-center justify-center font-bold text-h3 shrink-0 ' +
                        palette[i % palette.length]
                      }
                    >
                      {m.iconText}
                    </div>
                    <div className="min-w-0">
                      <p className="text-body-md font-bold text-primary truncate">
                        {m.name}
                      </p>
                      <p className="text-body-sm text-outline">
                        {m.category} · {m.transactionCount} transaction
                        {m.transactionCount === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-body-md font-bold text-primary">
                      {formatEUR(m.total)}
                    </p>
                    <div className="w-24 h-1.5 bg-surface-container-low rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full bg-primary-container rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="p-md bg-slate-50/50 text-center">
          <button className="text-body-sm font-semibold text-primary hover:text-secondary transition-colors">
            View All Merchants
          </button>
        </div>
      </div>
    </section>
  );
}
