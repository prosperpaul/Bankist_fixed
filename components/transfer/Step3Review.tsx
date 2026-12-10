'use client';

import type { Account, SubAccount } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface Step3Props {
  fromAccount: SubAccount;
  toRecipient: Account;
  amount: number;
  note: string;
  onEdit: () => void;
  onConfirm: () => void;
}

export default function Step3Review({
  fromAccount,
  toRecipient,
  amount,
  note,
  onEdit,
  onConfirm,
}: Step3Props) {
  const toInitials = toRecipient.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const today = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-lg">
        <p className="font-label-md text-label-md text-on-primary-container mb-xs uppercase tracking-widest">
          Step 3 of 3
        </p>
        <h2 className="font-h1 text-h1 text-primary">Review &amp; Confirm</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Verify the transaction details below before finalizing your transfer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-lg">
        {/* Amount card */}
        <div className="md:col-span-2 bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
          <div className="flex justify-between items-start mb-md">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                Sending amount
              </p>
              <h3 className="font-display text-display text-primary mt-xs">
                {formatEUR(amount)}
              </h3>
            </div>
            <div className="bg-secondary-container p-3 rounded-full">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                payments
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-surface-container-low rounded-lg w-fit">
            <span
              className="material-symbols-outlined text-secondary"
              style={{ fontSize: 16 }}
            >
              verified
            </span>
            <p className="font-body-sm text-body-sm text-secondary font-medium">
              Zero transfer fees applied
            </p>
          </div>
        </div>

        {/* From */}
        <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-md">
            From
          </p>
          <div className="flex items-center gap-md">
            <div className="w-12 h-12 bg-primary-container rounded-lg flex items-center justify-center text-white">
              <span className="material-symbols-outlined">{fromAccount.icon}</span>
            </div>
            <div className="min-w-0">
              <p className="font-financial-data text-financial-data text-primary truncate">
                {fromAccount.name}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {fromAccount.iban}
              </p>
            </div>
          </div>
        </div>

        {/* To */}
        <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-md">
            To
          </p>
          <div className="flex items-center gap-md">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-semibold">
              {toInitials}
            </div>
            <div className="min-w-0">
              <p className="font-financial-data text-financial-data text-primary truncate">
                {toRecipient.owner}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                @{toRecipient.username}
              </p>
            </div>
          </div>
        </div>

        {/* Details grid */}
        <div className="md:col-span-2 bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-lg">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                Scheduled
              </p>
              <p className="font-financial-data text-financial-data text-primary mt-1">
                Today, {today}
              </p>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                Estimated arrival
              </p>
              <p className="font-financial-data text-financial-data text-primary mt-1">
                Instant
              </p>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                Fees
              </p>
              <p className="font-financial-data text-financial-data text-secondary mt-1">
                {formatEUR(0)}
              </p>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                Reference
              </p>
              <p className="font-financial-data text-financial-data text-primary mt-1 truncate">
                {note.trim() || '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-md">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full bg-primary-container text-white py-4 rounded-xl font-h3 text-h3 shadow-[0_12px_24px_rgba(10,37,64,0.15)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          Confirm Transfer
          <span className="material-symbols-outlined">lock</span>
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="w-full bg-transparent text-primary py-4 rounded-xl font-h3 text-h3 border-[1.5px] border-outline-variant hover:bg-surface-container-low transition-colors"
        >
          Edit Details
        </button>
      </div>
    </div>
  );
}
