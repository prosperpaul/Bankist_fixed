'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

import type { TransactionCategory, TransactionMeta } from '@/lib/types';
import { formatNaira } from '@/lib/format';
import { categoryIcons, categoryLabels, channelLabels } from '@/components/ui/categories';

const STROKE = 1.75;

export type Txn = TransactionMeta & { amount: number; key: number };

const editable: TransactionCategory[] = ['food', 'shopping', 'transport', 'bills', 'entertainment', 'transfer', 'income', 'other'];

function whenLabel(d: Date) {
  const now = new Date();
  const t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return `Today, ${t}`;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `Yesterday, ${t}`;
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, ${t}`;
}

/** Bottom sheet with one transaction's details (Tidewater "Transaction details"). */
export default function TransactionSheet({
  txn,
  onClose,
  onChangeCategory,
  onCopied,
  onReport,
}: {
  txn: Txn;
  onClose: () => void;
  onChangeCategory: (c: TransactionCategory) => void;
  onCopied: (ok: boolean) => void;
  onReport: () => void;
}) {
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Drag the handle down to close.
  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDragY(Math.max(0, e.clientY - dragStart.current));
  };
  const onPointerUp = () => {
    if (dragY > 100) onClose();
    dragStart.current = null;
    setDragY(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={`${txn.merchant} details`}>
      <button type="button" aria-label="Close" onClick={onClose} className="tw-scrim absolute inset-0 bg-ink/40" />
      <div
        className="tw-sheet relative max-h-[92vh] w-full max-w-[28rem] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:max-w-[32rem]"
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
      >
        <div
          className="sticky top-0 z-10 -mx-5 flex cursor-grab touch-none justify-center bg-card pb-2 pt-3 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <button ref={closeRef} type="button" aria-label="Close details" onClick={onClose} className="rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-teal">
            <span className="block h-1 w-10 rounded-full bg-line" />
          </button>
        </div>

        <TransactionDetails txn={txn} onChangeCategory={onChangeCategory} onCopied={onCopied} onReport={onReport} />
      </div>
    </div>
  );
}

/**
 * One transaction's details: summary, status, reference, category, receipt.
 * Shown in the bottom sheet on phones and in a side panel on desktop.
 */
export function TransactionDetails({
  txn,
  onChangeCategory,
  onCopied,
  onReport,
}: {
  txn: Txn;
  onChangeCategory: (c: TransactionCategory) => void;
  onCopied: (ok: boolean) => void;
  onReport: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const Icon = categoryIcons[txn.category];
  const out = txn.amount < 0;
  const pending = txn.status === 'pending';
  const steps = ['Initiated', 'Processing', 'Completed'];
  const doneUpTo = pending ? 1 : 2; // index of last finished step

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(txn.reference ?? '');
      onCopied(true);
    } catch {
      onCopied(false);
    }
  };

  const downloadReceipt = () => {
    const lines = [
      'BANKIST — TRANSACTION RECEIPT',
      'Demo app. No real money is moved.',
      '',
      `Name:       ${txn.merchant}`,
      `Amount:     ${out ? '-' : '+'}${formatNaira(Math.abs(txn.amount))}`,
      `Date:       ${whenLabel(txn.date)}`,
      `Status:     ${pending ? 'Processing' : 'Completed'}`,
      `Reference:  ${txn.reference}`,
      `Category:   ${categoryLabels[txn.category]}`,
      `Type:       ${txn.channel ? channelLabels[txn.channel] : '-'}`,
      `Note:       ${txn.note ?? '-'}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bankist-receipt-${txn.reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };


  return (
    <>
      {/* Summary */}
      <div className="flex flex-col items-center pt-2 text-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-full ${pending ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-secondary-container text-on-secondary-fixed-variant'}`}>
          <Icon size={26} strokeWidth={STROKE} />
        </span>
        <h2 className="mt-3 font-heading text-headline-sm text-ink">{txn.merchant}</h2>
        <p className={`mt-1 font-heading text-headline-lg tabular-nums ${out ? 'text-money-out' : 'text-money-in'}`}>
          {out ? '-' : '+'}
          {formatNaira(Math.abs(txn.amount))}
        </p>
        <p className="mt-1 text-body-md text-ink-muted">{whenLabel(txn.date)}</p>
      </div>

      {/* Status timeline */}
      <ol className="mt-5 flex items-start rounded-2xl border border-line bg-canvas px-3 py-4" aria-label="Status">
        {steps.map((s, i) => {
          const done = i <= doneUpTo;
          const current = pending && i === doneUpTo;
          return (
            <li key={s} className="relative flex flex-1 flex-col items-center">
              {i > 0 && (
                <span
                  className={`absolute right-1/2 top-[13px] h-0.5 w-full ${i <= doneUpTo ? 'bg-teal' : 'bg-line'}`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full ${
                  done ? 'bg-teal text-white' : 'border-2 border-line bg-card'
                } ${current ? 'animate-pulse' : ''}`}
              >
                {done && <Check size={16} strokeWidth={2.5} />}
              </span>
              <span className={`mt-2 text-body-sm ${done ? 'text-ink' : 'text-ink-muted'}`}>
                {s}
                <span className="sr-only">{done ? (current ? ', in progress' : ', done') : ', not yet'}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {/* Details */}
      <dl className="mt-2 divide-y divide-line">
        <Row label="Reference">
          <span className="font-heading tabular-nums">{txn.reference}</span>
          <button
            type="button"
            onClick={copyRef}
            aria-label="Copy reference"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-teal outline-none hover:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Copy size={20} strokeWidth={STROKE} />
          </button>
        </Row>
        <Row label="Category">
          <span>{categoryLabels[txn.category]}</span>
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing(e => !e)}
            className="min-h-[40px] rounded-full px-2 text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal"
          >
            {editing ? 'Done' : 'Edit'}
          </button>
        </Row>
        {editing && (
          <div className="tw-enter flex flex-wrap gap-2 py-3" role="radiogroup" aria-label="Choose a category">
            {editable.map(c => {
              const on = c === txn.category;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    if (!on) onChangeCategory(c);
                    setEditing(false);
                  }}
                  className={`min-h-[36px] rounded-full border px-3 text-body-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
                    on ? 'border-petrol bg-petrol text-white' : 'border-line bg-card text-ink hover:border-teal/50'
                  }`}
                >
                  {categoryLabels[c]}
                </button>
              );
            })}
          </div>
        )}
        <Row label={out ? 'From account' : 'To account'}>
          <span className="tabular-nums">Current •••• 4412</span>
        </Row>
        {txn.note && (
          <Row label="Note">
            <span>{txn.note}</span>
          </Row>
        )}
      </dl>

      <div className="mt-5 space-y-3">
        <button
          type="button"
          onClick={downloadReceipt}
          className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-petrol text-label-lg text-white outline-none transition hover:bg-primary active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          Download receipt
        </button>
        <button
          type="button"
          onClick={onReport}
          className="flex min-h-[52px] w-full items-center justify-center rounded-full border border-line bg-card text-label-lg text-ink outline-none transition hover:bg-surface-container-low active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          Report an issue
        </button>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[60px] items-center justify-between gap-4 py-2">
      <dt className="text-body-lg text-ink-muted">{label}</dt>
      <dd className="flex items-center gap-3 text-right text-label-lg text-ink">{children}</dd>
    </div>
  );
}
