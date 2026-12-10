import type { GoalActivity } from '@/lib/types';
import { formatEURSigned } from '@/lib/format';

interface GoalActivityTableProps {
  activity: GoalActivity[];
}

export default function GoalActivityTable({ activity }: GoalActivityTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] p-8">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-h3 text-h3 text-primary">Recent Savings Activity</h3>
        <button className="text-secondary font-label-md text-label-md hover:underline">
          View All History
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-surface-container-highest">
              <th className="pb-4 font-label-md text-label-md text-on-surface-variant uppercase">
                Date
              </th>
              <th className="pb-4 font-label-md text-label-md text-on-surface-variant uppercase">
                Goal
              </th>
              <th className="pb-4 font-label-md text-label-md text-on-surface-variant uppercase">
                Type
              </th>
              <th className="pb-4 font-label-md text-label-md text-on-surface-variant uppercase text-right">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {activity.map(a => (
              <tr key={a.id}>
                <td className="py-4 font-body-sm text-body-sm text-on-surface">
                  {a.date.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="py-4 font-body-sm text-body-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: a.goalColor }}
                    />
                    {a.goalName}
                  </div>
                </td>
                <td className="py-4 font-body-sm text-body-sm text-on-surface-variant">
                  {a.type}
                </td>
                <td className="py-4 font-financial-data text-financial-data text-secondary text-right">
                  {formatEURSigned(a.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
