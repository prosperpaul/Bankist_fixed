import type { Bill } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface UpcomingBillsProps {
  bills: Bill[];
}

export default function UpcomingBills({ bills }: UpcomingBillsProps) {
  return (
    <div className="pt-md">
      <h3 className="font-h3 text-h3 text-primary mb-sm">Upcoming Bills</h3>
      <div className="space-y-sm">
        {bills.map(bill => (
          <div
            key={bill.id}
            className="flex items-center gap-md p-md bg-white rounded-xl border border-surface-container-highest shadow-sm"
          >
            <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">{bill.icon}</span>
            </div>
            <div className="flex-1">
              <p className="font-financial-data text-primary">{bill.name}</p>
              <p className="text-body-sm text-outline">Due in {bill.dueInDays} days</p>
            </div>
            <p className="font-financial-data text-primary">{formatEUR(bill.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
