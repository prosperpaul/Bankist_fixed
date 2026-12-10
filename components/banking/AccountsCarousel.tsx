import type { SubAccount } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface AccountsCarouselProps {
  accounts: SubAccount[];
}

export default function AccountsCarousel({ accounts }: AccountsCarouselProps) {
  return (
    <section className="space-y-sm">
      <div className="flex justify-between items-end">
        <h3 className="font-h3 text-h3 text-primary">Your Accounts</h3>
        <button className="text-secondary font-label-md text-label-md hover:underline">
          View All
        </button>
      </div>
      <div className="flex gap-md overflow-x-auto hide-scrollbar pb-2 -mx-4 px-4">
        {accounts.map(acc => (
          <div
            key={acc.iban}
            className="min-w-[280px] bg-white p-md rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container-highest"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="p-2 bg-secondary-fixed/20 rounded-lg text-secondary">
                <span className="material-symbols-outlined">{acc.icon}</span>
              </div>
              <span className="text-label-md text-outline">{acc.iban}</span>
            </div>
            <p className="text-body-sm text-on-surface-variant">{acc.name}</p>
            <p className="font-h2 text-h2 text-primary">{formatEUR(acc.balance)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
