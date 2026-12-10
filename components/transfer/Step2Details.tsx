'use client';

import type { Account, SubAccount } from '@/lib/types';

interface Step2Props {
  fromAccount: SubAccount;
  toRecipient: Account;
  amount: string;
  note: string;
  onAmountChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onCancel: () => void;
  onReview: () => void;
}

export default function Step2Details({
  fromAccount,
  toRecipient,
  amount,
  note,
  onAmountChange,
  onNoteChange,
  onCancel,
  onReview,
}: Step2Props) {
  const handleQuickAdd = (increment: number) => {
    const current = Number(amount) || 0;
    onAmountChange((current + increment).toFixed(2));
  };

  const handleMax = () => {
    onAmountChange(fromAccount.balance.toFixed(2));
  };

  const amountValid = Number(amount) > 0 && Number(amount) <= fromAccount.balance;
  const toInitials = toRecipient.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
      {/* Left: Input Details */}
      <div className="md:col-span-8 space-y-lg">
        <div className="flex items-center gap-xs mb-sm">
          <span className="font-label-md text-label-md text-on-secondary-container bg-secondary-container px-2 py-1 rounded-full uppercase tracking-widest">
            Step 2 of 3
          </span>
        </div>

        {/* Amount Input */}
        <section className="bg-surface-container-lowest rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
          <label
            htmlFor="transfer-amount"
            className="font-label-md text-label-md text-on-surface-variant block mb-md"
          >
            ENTER AMOUNT
          </label>
          <div className="flex items-center justify-center py-xl relative">
            <span className="font-display text-display text-primary-fixed-dim absolute left-0 md:left-gutter">
              €
            </span>
            <input
              id="transfer-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={e => {
                const v = e.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
                onAmountChange(v);
              }}
              placeholder="0.00"
              className="w-full text-center font-display text-display bg-transparent border-none focus:ring-0 focus:outline-none text-primary-container selection:bg-secondary-container"
            />
          </div>
          <div className="flex justify-center mt-md">
            <div className="flex gap-2 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => handleQuickAdd(100)}
                className="bg-surface-container-high px-4 py-2 rounded-full font-label-md text-label-md text-on-surface hover:bg-surface-container-highest transition-colors active:scale-95 duration-150"
              >
                + €100
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(500)}
                className="bg-surface-container-high px-4 py-2 rounded-full font-label-md text-label-md text-on-surface hover:bg-surface-container-highest transition-colors active:scale-95 duration-150"
              >
                + €500
              </button>
              <button
                type="button"
                onClick={handleMax}
                className="bg-surface-container-high px-4 py-2 rounded-full font-label-md text-label-md text-on-surface hover:bg-surface-container-highest transition-colors active:scale-95 duration-150"
              >
                Max
              </button>
            </div>
          </div>
          {Number(amount) > fromAccount.balance && (
            <p className="mt-md text-center text-body-sm text-error">
              Amount exceeds available balance.
            </p>
          )}
        </section>

        {/* Reference Note + Schedule */}
        <section className="bg-surface-container-lowest rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] space-y-lg">
          <div className="space-y-sm">
            <label htmlFor="transfer-note" className="font-h3 text-h3 text-primary-container block">
              Reference note
            </label>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Add a brief message for the recipient (optional).
            </p>
            <textarea
              id="transfer-note"
              value={note}
              onChange={e => onNoteChange(e.target.value)}
              placeholder="e.g. Monthly rent, Dinner last night..."
              rows={3}
              className="w-full border-[1.5px] border-[#E2E8F0] rounded-xl p-md font-body-md text-body-md focus:ring-2 focus:ring-secondary-container focus:border-primary-container transition-all resize-none focus:outline-none"
            />
          </div>

          <button
            type="button"
            className="w-full flex items-center justify-between p-md bg-surface-container-low rounded-lg border border-outline-variant hover:bg-surface-container transition-colors"
          >
            <div className="flex items-center gap-md">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-secondary-container">
                  schedule
                </span>
              </div>
              <div className="text-left">
                <p className="font-financial-data text-financial-data text-primary-container">
                  Schedule payment
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Send now</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </button>
        </section>
      </div>

      {/* Right: Transfer Details Summary */}
      <div className="md:col-span-4 space-y-lg">
        <div className="sticky top-24 space-y-lg">
          <section className="bg-primary-container text-on-primary-fixed rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.12)]">
            <h3 className="font-label-md text-label-md text-on-primary-container mb-lg">
              TRANSFER DETAILS
            </h3>
            <div className="space-y-lg relative">
              <div className="flex items-start gap-md">
                <div className="bg-primary-fixed-dim/20 p-2 rounded-lg shrink-0">
                  <span className="material-symbols-outlined text-primary-fixed">
                    {fromAccount.icon}
                  </span>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-primary-container">FROM</p>
                  <p className="font-h3 text-h3 text-white">{fromAccount.name}</p>
                  <p className="font-body-sm text-body-sm text-on-primary-container">
                    {fromAccount.iban}
                  </p>
                </div>
              </div>

              <div className="absolute left-6 top-12 bottom-12 w-px bg-on-primary-container/30" />

              <div className="flex items-start gap-md">
                <div className="bg-secondary-container p-2 rounded-lg shrink-0 w-10 h-10 flex items-center justify-center text-on-secondary-container font-semibold text-sm">
                  {toInitials}
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-primary-container">TO</p>
                  <p className="font-h3 text-h3 text-white">{toRecipient.owner}</p>
                  <p className="font-body-sm text-body-sm text-on-primary-container">
                    @{toRecipient.username}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Decorative panel (gradient replaces the design's hero image) */}
          <div className="relative rounded-xl overflow-hidden h-40">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-container via-primary to-[#001c37]">
              <div className="absolute top-4 right-4 w-32 h-32 bg-secondary opacity-25 blur-3xl rounded-full" />
              <div className="absolute bottom-4 left-4 w-28 h-28 bg-secondary-fixed opacity-20 blur-3xl rounded-full" />
            </div>
            <div className="absolute inset-0 p-md flex flex-col justify-end">
              <p className="font-h3 text-h3 text-white">Secure Transfers</p>
              <p className="font-body-sm text-body-sm text-secondary-container">
                Encrypted end-to-end
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-slate-200 z-40 p-4 md:col-span-12">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <p className="hidden md:block font-body-sm text-body-sm text-on-surface-variant">
            Review your transfer before confirming. Funds will be sent immediately after
            authentication.
          </p>
          <div className="flex gap-md w-full md:w-auto">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 md:flex-none px-xl py-3 rounded-xl border-[1.5px] border-primary-container font-h3 text-h3 text-primary-container hover:bg-surface-container-low active:scale-95 transition-all duration-150"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onReview}
              disabled={!amountValid}
              className={
                amountValid
                  ? 'flex-1 md:flex-none px-2xl py-3 rounded-xl bg-primary-container font-h3 text-h3 text-white shadow-lg hover:shadow-xl active:scale-95 transition-all duration-150'
                  : 'flex-1 md:flex-none px-2xl py-3 rounded-xl bg-surface-container-highest font-h3 text-h3 text-outline cursor-not-allowed'
              }
            >
              Review Transfer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
