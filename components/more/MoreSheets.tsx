'use client';

import { useState } from 'react';
import { Check, Copy, Download, FileCheck2, Share2 } from 'lucide-react';

import type { Account } from '@/lib/types';
import { getActivity } from '@/lib/data';
import { formatNaira } from '@/lib/format';
import { Sheet } from '@/components/ui/Sheet';

const STROKE = 1.75;

type Period = 'this-month' | 'last-month' | '3-months';
const periods: { id: Period; label: string }[] = [
  { id: 'this-month', label: 'This month' },
  { id: 'last-month', label: 'Last month' },
  { id: '3-months', label: 'Last 3 months' },
];

function periodRange(period: Period, now: Date): [Date, Date] {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (period === 'this-month') return [new Date(y, m, 1), now];
  if (period === 'last-month') return [new Date(y, m - 1, 1), new Date(y, m, 0, 23, 59, 59)];
  return [new Date(y, m - 2, 1), now];
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Quote a CSV cell if it holds a comma, quote or line break.
const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Download a statement (CSV, opens in Excel or Sheets) or an account letter. */
export function StatementsSheet({
  account,
  onClose,
  onDone,
}: {
  account: Account;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [period, setPeriod] = useState<Period>('this-month');
  const [now] = useState(() => new Date());
  const [from, to] = periodRange(period, now);
  const rows = getActivity(account).filter(t => t.date >= from && t.date <= to);
  const day = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const downloadStatement = () => {
    const lines = [
      ['Date', 'Description', 'Category', 'Reference', 'Money in', 'Money out'].join(','),
      ...[...rows].reverse().map(t =>
        [
          day(t.date),
          cell(t.merchant),
          t.category,
          t.reference ?? '',
          t.amount > 0 ? t.amount.toFixed(2) : '',
          t.amount < 0 ? (-t.amount).toFixed(2) : '',
        ].join(','),
      ),
    ];
    const label = periods.find(p => p.id === period)!.label.toLowerCase().replace(/ /g, '-');
    download(`bankist-statement-${label}.csv`, lines.join('\n'), 'text/csv');
    onDone('Statement downloaded');
  };

  const downloadLetter = () => {
    const text = [
      'BANKIST — ACCOUNT CONFIRMATION (SAMPLE)',
      '',
      `Date: ${day(now)}`,
      '',
      `This is to confirm that ${account.owner} (@${account.username}) holds an`,
      'account with Bankist, in good standing.',
      '',
      `Available balance: ${formatNaira(account.balance)}`,
      '',
      'This sample letter was produced by the Bankist demo app and is not a',
      'real bank document.',
    ].join('\n');
    download('bankist-account-confirmation.txt', text, 'text/plain');
    onDone('Account letter downloaded');
  };

  return (
    <Sheet label="Statements & documents" onClose={onClose}>
      <h3 className="mb-2 text-label-md text-ink-muted">Account statement</h3>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Period">
        {periods.map(p => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={period === p.id}
            onClick={() => setPeriod(p.id)}
            className={`min-h-[44px] rounded-full border px-4 text-label-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
              period === p.id ? 'border-petrol bg-petrol text-white' : 'border-line text-ink hover:bg-surface-container'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-body-md text-ink-muted">
        {day(from)} to {day(to)} · {rows.length} {rows.length === 1 ? 'transaction' : 'transactions'}
      </p>
      <button
        type="button"
        onClick={downloadStatement}
        disabled={rows.length === 0}
        className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50"
      >
        <Download size={18} strokeWidth={STROKE} />
        {rows.length === 0 ? 'No transactions in this period' : 'Download statement (CSV)'}
      </button>

      <h3 className="mb-2 mt-6 text-label-md text-ink-muted">Documents</h3>
      <button
        type="button"
        onClick={downloadLetter}
        className="flex min-h-[60px] w-full items-center gap-4 rounded-2xl border border-line px-4 text-left outline-none transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-teal"
      >
        <FileCheck2 size={22} strokeWidth={STROKE} className="text-teal" />
        <span className="flex-1">
          <span className="block text-body-lg text-ink">Account confirmation letter</span>
          <span className="block text-body-sm text-ink-muted">For visas, rent and employers</span>
        </span>
        <Download size={18} strokeWidth={STROKE} className="text-ink-muted" />
      </button>
    </Sheet>
  );
}

/** Share a personal invite code. */
export function ReferSheet({
  account,
  onClose,
  onToast,
}: {
  account: Account;
  onClose: () => void;
  onToast: (message: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const code = `${account.username.replace(/\d+$/, '').toUpperCase()}2500`;
  const link = `https://bankist-fixed.vercel.app/?ref=${code}`;
  const message = `Join me on Bankist and we both get ₦2,500 after your first transfer. Use my code ${code}: ${link}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast("Couldn't copy. Select the code and copy it instead.");
    }
  };

  const share = async () => {
    if (navigator.share) {
      // The user closing the share menu also lands in catch: nothing to do.
      await navigator.share({ title: 'Join me on Bankist', text: message }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      onToast('Invite message copied. Paste it anywhere to share.');
    } catch {
      onToast("Couldn't copy the invite message.");
    }
  };

  return (
    <Sheet label="Refer a friend" onClose={onClose}>
      <div className="rounded-2xl bg-tertiary-fixed/60 p-5 text-center">
        <p className="font-heading text-headline-md text-ink">You both get ₦2,500</p>
        <p className="mt-1 text-body-md text-ink-muted">When a friend joins with your code and makes their first transfer.</p>
      </div>

      <p className="mb-2 mt-5 text-label-md text-ink-muted">Your code</p>
      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-teal/60 bg-card p-2 pl-5">
        <span className="flex-1 font-heading text-headline-sm tracking-[0.15em] text-ink">{code}</span>
        <button
          type="button"
          onClick={copy}
          className="flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-label-lg text-teal outline-none hover:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
        >
          {copied ? <Check size={18} strokeWidth={STROKE} /> : <Copy size={18} strokeWidth={STROKE} />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={share}
        className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep focus-visible:ring-2 focus-visible:ring-teal"
      >
        <Share2 size={18} strokeWidth={STROKE} />
        Share invite
      </button>
      <p className="mt-3 text-center text-body-sm text-ink-muted">0 friends joined so far</p>
    </Sheet>
  );
}
