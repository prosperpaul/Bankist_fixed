'use client';

import { formatEUR } from '@/lib/format';

interface SuccessReceiptProps {
  recipientName: string;
  amount: number;
  onDone: () => void;
}

export default function SuccessReceipt({ recipientName, amount, onDone }: SuccessReceiptProps) {
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 bg-primary-container/40 backdrop-blur-sm z-[60] flex items-center justify-center p-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-sm rounded-2xl p-lg shadow-[0_20px_48px_rgba(10,37,64,0.2)] border border-secondary/20">
        <div className="flex items-center gap-3 mb-md">
          <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-white">
            <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
              check
            </span>
          </div>
          <div>
            <p className="font-h3 text-h3 text-primary">Transfer Sent</p>
            <p className="font-label-md text-label-md text-secondary uppercase tracking-widest">
              Transaction successful
            </p>
          </div>
        </div>
        <div className="space-y-2 border-t border-surface-container pt-md">
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-body-sm">To</span>
            <span className="text-primary font-financial-data truncate ml-2">{recipientName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-body-sm">Amount</span>
            <span className="text-primary font-financial-data">{formatEUR(amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-body-sm">Date</span>
            <span className="text-primary font-financial-data">{date}</span>
          </div>
        </div>
        <div className="flex gap-md mt-lg">
          <button
            type="button"
            className="flex-1 py-2 border-[1.5px] border-primary rounded-lg font-label-md text-label-md text-primary hover:bg-primary hover:text-white transition-all uppercase tracking-widest"
          >
            Download receipt
          </button>
          <button
            type="button"
            onClick={onDone}
            className="flex-1 py-2 bg-primary-container rounded-lg font-label-md text-label-md text-white uppercase tracking-widest"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
