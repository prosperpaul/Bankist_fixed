import type { LoanPayment } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface RepaymentsTableProps {
  payments: LoanPayment[];
}

const typeLabel: Record<LoanPayment['loanType'], string> = {
  personal: 'Personal',
  mortgage: 'Mortgage',
  auto: 'Auto',
  student: 'Student',
  business: 'Business',
};

const typePill: Record<LoanPayment['loanType'], string> = {
  personal: 'bg-secondary-container text-on-secondary-container',
  mortgage: 'bg-slate-100 text-on-surface-variant',
  auto: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  student: 'bg-secondary-container text-on-secondary-container',
  business: 'bg-primary-container/10 text-primary-container',
};

export default function RepaymentsTable({ payments }: RepaymentsTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50 overflow-hidden">
      <div className="px-lg py-md border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-h3 text-h3 text-primary">Recent Repayments</h3>
        <button
          type="button"
          className="text-on-secondary-container font-label-md text-label-md flex items-center gap-xs hover:underline"
        >
          View All
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
            chevron_right
          </span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                Transaction
              </th>
              <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                Loan type
              </th>
              <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                Date
              </th>
              <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant uppercase tracking-widest text-right">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {payments.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-lg py-md font-body-md text-body-md text-primary">
                  {p.description}
                </td>
                <td className="px-lg py-md">
                  <span
                    className={
                      'px-2 py-0.5 rounded-full text-[12px] font-medium ' +
                      typePill[p.loanType]
                    }
                  >
                    {typeLabel[p.loanType]}
                  </span>
                </td>
                <td className="px-lg py-md font-body-md text-body-md text-on-surface-variant">
                  {p.date.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td
                  className={
                    'px-lg py-md font-financial-data text-financial-data text-right ' +
                    (p.isPrincipal ? 'text-on-secondary-container' : 'text-primary')
                  }
                >
                  {formatEUR(p.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
