import { ArrowLeft } from 'lucide-react';
import type { Contact } from '@/lib/types';

export const STROKE = 1.75;

export function initialsOf(name: string) {
  const parts = name.split(' ').filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function firstName(name: string) {
  return name.split(' ')[0] ?? name;
}

/** "@davis10" or "GTBank · 0123456789". */
export function contactLine(c: Contact) {
  return c.username ? `@${c.username}` : `${c.bank} · ${c.accountNumber}`;
}

export function isBankist(c: Contact) {
  return !!c.username;
}

/**
 * Transfer fee. Free between Bankist users. Other banks use the usual
 * Nigerian instant-transfer bands.
 */
export function feeFor(c: Contact, amount: number) {
  if (isBankist(c)) return 0;
  if (amount <= 5_000) return 10.75;
  if (amount <= 50_000) return 26.88;
  return 53.75;
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-16 w-16 text-headline-sm' : size === 'sm' ? 'h-8 w-8 text-label-md' : 'h-12 w-12 text-label-lg';
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full border border-secondary-fixed-dim/60 bg-secondary-fixed font-heading text-on-secondary-fixed ${box}`}
    >
      {initialsOf(name)}
    </span>
  );
}

export function BackButton({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
    >
      <ArrowLeft size={24} strokeWidth={STROKE} />
    </button>
  );
}

/** Sentence-case title bar used on each step. */
export function StepHeader({ title, onBack, center = false }: { title: string; onBack: () => void; center?: boolean }) {
  return (
    <div className="relative flex min-h-[56px] items-center">
      <BackButton onClick={onBack} />
      <h1 className={`font-heading text-headline-sm text-ink ${center ? 'absolute left-1/2 -translate-x-1/2' : 'ml-3'}`}>{title}</h1>
    </div>
  );
}

/** Most you can send in transfers per day (sample figure for the demo). */
export const DAILY_TRANSFER_LIMIT = 1_000_000;

/** Total sent in transfers today, so the daily limit can be checked. */
export function sentToday(activity: { amount: number; channel?: string; date: Date }[], now = new Date()) {
  return activity
    .filter(t => t.amount < 0 && t.channel === 'transfer' && t.date.toDateString() === now.toDateString())
    .reduce((sum, t) => sum - t.amount, 0);
}
