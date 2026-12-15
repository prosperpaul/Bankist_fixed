'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Delete, NotebookPen } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { formatNaira, formatNairaWhole } from '@/lib/format';
import { Avatar, BackButton, STROKE } from './shared';

const QUICK = [5_000, 10_000, 25_000, 50_000];
const MIN = 100;
const MAX_DIGITS = 9; // up to ₦999,999,999

/** Parse the typed text ("25000", "250.5") into a number. */
const toNumber = (text: string) => (text ? Number(text) : 0);

/** Show what's typed with commas, keeping a trailing "." or partial kobo. */
function display(text: string) {
  if (!text) return '₦0.00';
  const [whole, frac] = text.split('.');
  const w = Number(whole || '0').toLocaleString('en-NG');
  if (frac === undefined) return `₦${w}.00`;
  return `₦${w}.${frac.padEnd(2, '0')}`;
}

/** Enter how much to send, with quick amounts and an optional note. */
export default function AmountStep({
  to,
  balance,
  remainingToday = Infinity,
  initialAmount,
  initialNote,
  onBack,
  onContinue,
}: {
  to: Contact;
  balance: number;
  /** What's left of today's transfer limit. */
  remainingToday?: number;
  initialAmount?: number;
  initialNote?: string;
  onBack: () => void;
  onContinue: (amount: number, note: string) => void;
}) {
  const [text, setText] = useState(initialAmount ? String(initialAmount) : '');
  const [note, setNote] = useState(initialNote ?? '');
  const [bump, setBump] = useState(0);

  const amount = toNumber(text);
  const error =
    amount > balance
      ? "That's more than your available balance."
      : amount > remainingToday
        ? `That's over today's transfer limit. You can send up to ${formatNairaWhole(remainingToday)} more today.`
        : amount > 0 && amount < MIN ? `The smallest transfer is ${formatNairaWhole(MIN)}.` : '';
  const canContinue = amount >= MIN && !error;

  const press = useCallback((key: string) => {
    setText(prev => {
      if (key === '.') {
        if (prev.includes('.')) return prev;
        return (prev || '0') + '.';
      }
      const [whole, frac] = prev.split('.');
      if (frac !== undefined && frac.length >= 2) return prev; // max 2 decimals
      if (frac === undefined && whole.replace(/^0+/, '').length >= MAX_DIGITS) return prev;
      if (prev === '0') return key;
      return prev + key;
    });
    setBump(b => b + 1);
  }, []);

  const backspace = useCallback(() => setText(prev => prev.slice(0, -1)), []);

  // Physical keyboard, except while typing a note.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (/^\d$/.test(e.key) || e.key === '.') press(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Enter' && canContinue) onContinue(amount, note.trim());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, backspace, canContinue, amount, note, onContinue]);

  return (
    <div className="tw-slide-in mx-auto flex min-h-screen max-w-[28rem] flex-col px-4 pb-4 lg:max-w-[32rem]">
      <div className="relative flex min-h-[64px] items-center">
        <span className="rounded-full border border-line bg-card">
          <BackButton onClick={onBack} />
        </span>
        <span className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4">
          <Avatar name={to.name} size="sm" />
          <span className="max-w-[12rem] truncate text-label-lg text-ink">To: {to.name}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center py-6 text-center">
        <p
          key={bump}
          className={`tw-dot font-heading text-display-lg tabular-nums ${error ? 'text-danger' : amount ? 'text-ink' : 'text-ink-muted'}`}
          aria-live="polite"
        >
          {display(text)}
        </p>
        <p className={`mt-1 flex items-center justify-center gap-1 text-body-md ${error ? 'text-danger' : 'text-ink-muted'}`}>
          {error ? (
            <>
              <AlertCircle size={16} strokeWidth={STROKE} />
              {error}
            </>
          ) : (
            <>Available: {formatNaira(balance)}</>
          )}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {QUICK.map(q => {
          const on = amount === q;
          return (
            <button
              key={q}
              type="button"
              onClick={() => setText(String(q))}
              disabled={q > balance}
              className={`min-h-[44px] rounded-full border text-label-lg tabular-nums outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-40 ${
                on ? 'border-petrol bg-petrol text-white' : 'border-line bg-card text-ink hover:border-teal/50'
              }`}
            >
              {formatNairaWhole(q)}
            </button>
          );
        })}
      </div>

      <label className="relative mt-4 block">
        <span className="sr-only">Note (optional)</span>
        <NotebookPen size={20} strokeWidth={STROKE} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          value={note}
          onChange={e => setNote(e.target.value.slice(0, 60))}
          placeholder="Add a note (optional)"
          className="min-h-[52px] w-full rounded-lg border border-line bg-card pl-12 pr-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:ring-2 focus:ring-teal/20"
        />
      </label>

      <button
        type="button"
        disabled={!canContinue}
        onClick={() => onContinue(amount, note.trim())}
        className="mt-6 min-h-[52px] w-full rounded-full bg-petrol text-label-lg text-white outline-none transition active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:bg-surface-container-high disabled:text-ink-muted"
      >
        Continue
      </button>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map(k => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            aria-label={k === '.' ? 'Decimal point' : k}
            className="min-h-[52px] rounded-xl border border-line bg-card font-heading text-headline-sm text-ink outline-none transition duration-100 hover:bg-surface-container-low active:scale-95 active:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={backspace}
          aria-label="Delete last digit"
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-line bg-card text-ink outline-none transition hover:bg-surface-container-low active:scale-95 focus-visible:ring-2 focus-visible:ring-teal"
        >
          <Delete size={24} strokeWidth={STROKE} />
        </button>
      </div>
    </div>
  );
}
