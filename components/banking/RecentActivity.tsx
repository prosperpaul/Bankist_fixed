import type { Account, TransactionCategory } from '@/lib/types';
import { getTransactionMeta } from '@/lib/data';
import { formatEURSigned, formatRelative } from '@/lib/format';

interface RecentActivityProps {
  account: Account;
  limit?: number;
}

const categoryStyle: Record<TransactionCategory, string> = {
  food: 'bg-orange-500/10 text-orange-300',
  shopping: 'bg-pink-500/10 text-pink-300',
  transport: 'bg-cyan-500/10 text-cyan-300',
  income: 'bg-emerald-500/10 text-emerald-300',
  bills: 'bg-amber-500/10 text-amber-300',
  entertainment: 'bg-violet-500/10 text-violet-300',
  transfer: 'bg-white/5 text-white/60',
  other: 'bg-white/5 text-white/60',
};

export default function RecentActivity({ account, limit = 5 }: RecentActivityProps) {
  const items = account.transactions
    .map((amount, i) => ({
      amount,
      meta: getTransactionMeta(amount, account.transactions.length - 1 - i),
    }))
    .reverse()
    .slice(0, limit);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-white/50">
          Recent activity
        </h3>
        <button
          type="button"
          className="text-xs font-medium text-[#a78bfa] transition hover:text-[#c4b5fd]"
        >
          View all →
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
        {items.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
              <span className="material-symbols-outlined text-white/40" style={{ fontSize: 24 }}>
                receipt_long
              </span>
            </div>
            <p className="text-sm text-white/40">No transactions yet.</p>
            <p className="mt-1 text-xs text-white/30">
              Send or receive money to see activity here.
            </p>
          </div>
        ) : (
          items.map((t, i) => {
            const isLast = i === items.length - 1;
            const isDeposit = t.amount > 0;
            return (
              <div
                key={i}
                className={`flex items-center gap-4 p-4 transition hover:bg-white/[0.03] ${
                  !isLast ? 'border-b border-white/5' : ''
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/80">
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    {t.meta.icon}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-white">
                      {t.meta.merchant}
                    </p>
                    <p
                      className={`shrink-0 text-sm font-semibold ${
                        isDeposit ? 'text-emerald-300' : 'text-white'
                      }`}
                    >
                      {formatEURSigned(t.amount)}
                    </p>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-white/40">
                      {formatRelative(t.meta.date)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        categoryStyle[t.meta.category]
                      }`}
                    >
                      {t.meta.category}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
