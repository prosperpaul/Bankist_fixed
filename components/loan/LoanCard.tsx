import type { Loan } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface LoanCardProps {
  loan: Loan;
}

const typeLabel: Record<Loan['type'], string> = {
  personal: 'Personal Loan',
  mortgage: 'Mortgage',
  auto: 'Auto Loan',
  student: 'Student Loan',
  business: 'Business Loan',
};

const typePillStyle: Record<Loan['type'], string> = {
  personal: 'bg-secondary-container text-on-secondary-container',
  mortgage: 'bg-primary-container text-on-primary-container',
  auto: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  student: 'bg-secondary-container text-on-secondary-container',
  business: 'bg-primary-container text-on-primary-container',
};

const progressLabel: Record<Loan['type'], string> = {
  personal: 'Repayment progress',
  mortgage: 'Equity growth',
  auto: 'Repayment progress',
  student: 'Repayment progress',
  business: 'Repayment progress',
};

export default function LoanCard({ loan }: LoanCardProps) {
  return (
    <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
      <div className="flex justify-between items-start mb-md">
        <div>
          <span
            className={
              'text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter mb-sm inline-block ' +
              typePillStyle[loan.type]
            }
          >
            {typeLabel[loan.type]}
          </span>
          <h3 className="font-h3 text-h3 text-primary">{loan.name}</h3>
        </div>
        <span className="material-symbols-outlined text-on-surface-variant">
          {loan.icon}
        </span>
      </div>
      <div className="mb-lg">
        <div className="flex justify-between mb-xs">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {progressLabel[loan.type]}
          </p>
          <p className="font-financial-data text-body-sm text-primary">
            {loan.progressPercent}%
          </p>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-on-secondary-container h-full"
            style={{ width: `${loan.progressPercent}%` }}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-md">
        <div className="bg-slate-50 p-sm rounded-lg">
          <p className="font-label-md text-[10px] text-on-surface-variant uppercase">
            Rate
          </p>
          <p className="font-financial-data text-financial-data text-primary">
            {loan.rate.toFixed(2)}%
          </p>
        </div>
        <div className="bg-slate-50 p-sm rounded-lg">
          <p className="font-label-md text-[10px] text-on-surface-variant uppercase">
            Monthly
          </p>
          <p className="font-financial-data text-financial-data text-primary">
            {formatEUR(loan.monthlyPayment)}
          </p>
        </div>
      </div>
    </div>
  );
}
