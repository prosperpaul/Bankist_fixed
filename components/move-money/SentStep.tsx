'use client';

import { Check, Copy } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { formatNaira } from '@/lib/format';
import { STROKE, contactLine } from './shared';

/** "Transfer sent!" confirmation with a receipt. */
export default function SentStep({
  to,
  amount,
  fee,
  note,
  reference,
  sentAt,
  fromLabel,
  onDone,
  onToast,
}: {
  to: Contact;
  amount: number;
  fee: number;
  note: string;
  reference: string;
  sentAt: Date;
  fromLabel: string;
  onDone: () => void;
  onToast: (message: string) => void;
}) {
  const when = `Today, ${sentAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;

  const receiptText = [
    'Bankist transfer receipt (demo app, no real money moved)',
    `Amount: ${formatNaira(amount)}`,
    `To: ${to.name} (${contactLine(to)})`,
    `From: ${fromLabel}`,
    fee ? `Fee: ${formatNaira(fee)}` : 'Fee: free',
    note ? `Note: ${note}` : '',
    `Date: ${when}`,
    `Reference: ${reference}`,
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(done);
    } catch {
      onToast("Couldn't copy");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bankist transfer receipt', text: receiptText });
        return;
      } catch {
        // Closed the share sheet: nothing to do.
        return;
      }
    }
    copy(receiptText, 'Receipt copied. Paste it anywhere to share.');
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[28rem] flex-col px-4 pb-6 lg:max-w-[32rem]">
      <div className="flex flex-col items-center pt-20 text-center">
        <span className="tw-dot flex h-28 w-28 items-center justify-center rounded-full border-4 border-saffron/50 bg-tertiary-fixed/50">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-teal text-white">
            <Check size={38} strokeWidth={2.25} />
          </span>
        </span>
        <h1 className="tw-enter mt-6 font-heading text-headline-lg text-ink" style={{ animationDelay: '120ms' }}>
          Transfer sent!
        </h1>
        <p className="tw-enter mt-2 font-heading text-display-lg-mobile tabular-nums text-ink" style={{ animationDelay: '180ms' }}>
          {formatNaira(amount)}
        </p>
        <p className="tw-enter mt-1 text-body-lg text-ink-muted" style={{ animationDelay: '220ms' }}>
          to {to.name}
        </p>
      </div>

      <dl className="tw-enter mt-8 divide-y divide-line rounded-2xl border border-line bg-card px-5" style={{ animationDelay: '280ms' }}>
        <div className="flex min-h-[64px] items-center justify-between gap-3">
          <dt className="text-body-lg text-ink-muted">Reference</dt>
          <dd className="flex items-center gap-2 text-label-lg tabular-nums text-ink">
            {reference}
            <button
              type="button"
              aria-label="Copy reference"
              onClick={() => copy(reference, 'Reference copied')}
              className="flex h-10 w-10 items-center justify-center rounded-full text-teal outline-none hover:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
            >
              <Copy size={20} strokeWidth={STROKE} />
            </button>
          </dd>
        </div>
        <div className="flex min-h-[56px] items-center justify-between">
          <dt className="text-body-lg text-ink-muted">Date</dt>
          <dd className="text-label-lg text-ink">{when}</dd>
        </div>
        <div className="flex min-h-[56px] items-center justify-between">
          <dt className="text-body-lg text-ink-muted">From</dt>
          <dd className="text-label-lg tabular-nums text-ink">{fromLabel}</dd>
        </div>
        {fee > 0 && (
          <div className="flex min-h-[56px] items-center justify-between">
            <dt className="text-body-lg text-ink-muted">Fee</dt>
            <dd className="text-label-lg tabular-nums text-ink">{formatNaira(fee)}</dd>
          </div>
        )}
      </dl>

      <div className="flex-1" />

      <button
        type="button"
        onClick={onDone}
        className="mt-8 min-h-[52px] w-full rounded-full bg-petrol text-label-lg text-white outline-none transition hover:bg-primary active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      >
        Done
      </button>
      <button
        type="button"
        onClick={share}
        className="mt-3 min-h-[52px] w-full rounded-full border border-teal bg-transparent text-label-lg text-teal outline-none transition hover:bg-secondary-container/30 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      >
        Share receipt
      </button>
    </div>
  );
}
