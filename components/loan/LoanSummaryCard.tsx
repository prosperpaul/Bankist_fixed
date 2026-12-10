import type { Loan } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface LoanSummaryCardProps {
  loans: Loan[];
}

export default function LoanSummaryCard({ loans }: LoanSummaryCardProps) {
  const outstanding = loans.reduce((sum, l) => sum + l.remainingBalance, 0);
  const avgRate =
    loans.length > 0
      ? loans.reduce((sum, l) => sum + l.rate, 0) / loans.length
      : 0;
  const nextPayment = loans
    .map(l => l.nextPaymentDate)
    .sort((a, b) => a.getTime() - b.getTime())[0];

  const nextPaymentLabel = nextPayment
    ? nextPayment.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
      <div className="flex items-center gap-sm mb-lg">
        <div className="w-10 h-10 bg-secondary-container rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-on-secondary-container">
            account_balance_wallet
          </span>
        </div>
        <h3 className="font-h3 text-h3 text-primary">Total Debt</h3>
      </div>
      <div className="space-y-md">
        <div>
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
            Outstanding balance
          </p>
          <p className="font-display text-display text-primary mt-1">
            {formatEUR(outstanding)}
          </p>
        </div>
        <div className="pt-md border-t border-slate-100 flex justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">
              Combined interest
            </p>
            <p className="font-financial-data text-financial-data text-secondary">
              {avgRate.toFixed(2)}% Avg
            </p>
          </div>
          <div className="text-right">
            <p className="font-label-md text-label-md text-on-surface-variant">
              Next payment
            </p>
            <p className="font-financial-data text-financial-data text-primary">
              {nextPaymentLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
