'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, CircleCheck, Plus, Receipt, RefreshCw, ShieldCheck, Zap, type LucideIcon } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { formatNaira, formatNairaWhole, formatRelative } from '@/lib/format';
import { inputClass, primaryButton } from '@/components/ui/Form';
import ScheduledList from './ScheduledList';
import { Avatar, DAILY_TRANSFER_LIMIT, STROKE, contactLine, feeFor, isBankist } from './shared';

const QUICK = [5_000, 10_000, 25_000, 50_000];
const MIN = 100;

export type Draft = { to: Contact; amount: number; note: string };
type Activity = { key: number; merchant: string; amount: number; date: Date; channel?: string };

/**
 * Move money on wide screens: actions, quick send and the send form on the
 * left; limit, scheduled payments and recent transfers on the right.
 * "Continue to review" hands over to the same review and passcode screens
 * phones use.
 */
export default function MoveMoneyDesktop({
  people,
  balance,
  fromLabel,
  usedToday,
  activity,
  draft,
  autopay,
  onToggleAutopay,
  onReview,
  onNewRecipient,
  onRequest,
  onSoon,
  onSeeAll,
}: {
  people: Contact[];
  balance: number;
  fromLabel: string;
  usedToday: number;
  activity: Activity[];
  draft: Draft | null;
  autopay: Record<string, boolean>;
  onToggleAutopay: (id: string, name: string, on: boolean) => void;
  onReview: (d: Draft) => void;
  onNewRecipient: () => void;
  onRequest: () => void;
  onSoon: (what: string) => void;
  onSeeAll: () => void;
}) {
  const [to, setTo] = useState<Contact>(draft?.to ?? people[0]);
  const [text, setText] = useState(draft?.amount ? String(draft.amount) : '');
  const [note, setNote] = useState(draft?.note ?? '');
  const [tried, setTried] = useState(false);

  // A recipient added from the sheet isn't in the saved list yet: show it too.
  const choices = people.some(p => p.name === to.name) ? people : [to, ...people];
  const remaining = Math.max(0, DAILY_TRANSFER_LIMIT - usedToday);
  const amount = Number(text || 0);
  const fee = feeFor(to, amount);
  const error = !amount
    ? 'Enter an amount'
    : amount < MIN
      ? `The smallest transfer is ${formatNairaWhole(MIN)}`
      : amount + fee > balance
        ? 'That’s more than your available balance'
        : amount > remaining
          ? `Over today’s limit: you can send ${formatNairaWhole(remaining)} more today`
          : null;
  const recent = activity.filter(t => t.amount < 0 && t.channel === 'transfer').slice(0, 3);

  const tiles: { title: string; icon: LucideIcon; active?: boolean; onClick: () => void }[] = [
    { title: 'Send money', icon: ArrowUp, active: true, onClick: () => document.getElementById('send-amount')?.focus() },
    { title: 'Request money', icon: ArrowDown, onClick: onRequest },
    { title: 'Pay bills', icon: Receipt, onClick: () => onSoon('Paying bills') },
    { title: 'Exchange', icon: RefreshCw, onClick: () => onSoon('Exchange') },
  ];

  return (
    <main className="mx-auto max-w-[76rem] px-8 pb-12 pt-8">
      <h1 className="font-heading text-headline-lg text-ink">Move money</h1>
      <p className="mt-1 text-body-lg text-ink-muted">Send to anyone, request money, or pay bills.</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-6">
        {/* Left: actions, quick send, form */}
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {tiles.map((t, i) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.title}
                  type="button"
                  onClick={t.onClick}
                  aria-current={t.active ? 'true' : undefined}
                  className={`tw-enter flex min-h-[132px] flex-col justify-between rounded-2xl border bg-card p-5 text-left outline-none transition duration-150 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-teal active:scale-[0.98] ${
                    t.active ? 'border-2 border-petrol' : 'border-line hover:border-teal/40'
                  }`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${t.active ? 'bg-secondary-container text-petrol' : 'bg-surface-container text-teal'}`}>
                    <Icon size={22} strokeWidth={STROKE} />
                  </span>
                  <span className="text-label-lg text-ink">{t.title}</span>
                </button>
              );
            })}
          </div>

          <section className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '120ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-headline-sm text-ink">Quick send</h2>
              <button type="button" onClick={onNewRecipient} className="flex min-h-[44px] items-center gap-1 rounded-full px-2 text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal">
                <Plus size={18} strokeWidth={STROKE} />
                New recipient
              </button>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3" role="radiogroup" aria-label="Quick send">
              {people.slice(0, 4).map(c => {
                const on = c.name === to.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setTo(c)}
                    className={`flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-xl border px-2 outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
                      on ? 'border-petrol bg-secondary-container/40' : 'border-line hover:border-teal/40'
                    }`}
                  >
                    <Avatar name={c.name} />
                    <span className="w-full truncate text-center text-body-md text-ink">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <form
            noValidate
            className="tw-enter rounded-2xl border border-line bg-card p-6"
            style={{ animationDelay: '180ms' }}
            onSubmit={e => {
              e.preventDefault();
              setTried(true);
              if (!error) onReview({ to, amount, note: note.trim() });
            }}
          >
            <h2 className="font-heading text-headline-sm text-ink">Send money</h2>

            <p className="mb-1.5 mt-5 text-label-md text-ink">From account</p>
            <p className={`${inputClass} flex items-center border-line bg-surface-container-low`}>
              {fromLabel} <span className="ml-1 text-ink-muted">({formatNaira(balance)} available)</span>
            </p>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-label-md text-ink">To</span>
              <select
                value={to.name}
                onChange={e => setTo(choices.find(c => c.name === e.target.value) ?? to)}
                className={`${inputClass} border-line`}
              >
                {choices.map(c => (
                  <option key={c.name} value={c.name}>
                    {c.name} · {contactLine(c)}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-label-md text-ink">Amount</span>
              <span
                className={`flex min-h-[60px] items-center rounded-lg border bg-card focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/20 ${
                  tried && error ? 'border-danger' : 'border-line'
                }`}
              >
                <span className="pl-4 font-heading text-headline-md text-ink-muted">₦</span>
                <input
                  id="send-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  value={text ? Number(text.split('.')[0]).toLocaleString('en-NG') + (text.includes('.') ? '.' + text.split('.')[1] : '') : ''}
                  onChange={e => {
                    const clean = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
                    const [w, f] = clean.split('.');
                    setText(f === undefined ? w.slice(0, 9) : `${w.slice(0, 9)}.${f.slice(0, 2)}`);
                  }}
                  placeholder="0.00"
                  aria-invalid={tried && !!error}
                  aria-describedby="send-amount-msg"
                  className="min-h-[58px] w-full bg-transparent px-3 font-heading text-headline-md tabular-nums text-ink outline-none placeholder:text-ink-muted/60"
                />
              </span>
            </label>
            <p id="send-amount-msg" className={`mt-1 min-h-5 text-body-sm ${tried && error ? 'text-danger' : 'text-ink-muted'}`}>
              {tried && error ? error : `Up to ${formatNairaWhole(Math.min(remaining, balance))} today`}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setText(String(q))}
                  aria-pressed={amount === q}
                  className={`min-h-[44px] rounded-full border px-4 text-label-lg tabular-nums outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-teal ${
                    amount === q ? 'border-teal bg-secondary-container text-petrol' : 'border-line bg-card text-ink hover:border-teal/50'
                  }`}
                >
                  {formatNairaWhole(q)}
                </button>
              ))}
            </div>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-label-md text-ink">Note (optional)</span>
              <input value={note} onChange={e => setNote(e.target.value.slice(0, 60))} placeholder="Lunch split" className={`${inputClass} border-line`} />
            </label>

            <p className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-surface-container-low px-4 py-3 text-body-md text-ink">
              <Zap size={18} strokeWidth={STROKE} className="shrink-0 text-teal" />
              <span className="flex-1">
                {isBankist(to) ? 'Bankist transfer' : `Instant transfer to ${to.bank}`} · Fee: {fee ? formatNaira(fee) : 'Free'}
              </span>
              <span className="text-body-sm text-teal">Arrives in seconds</span>
            </p>

            <button type="submit" className={`${primaryButton} mt-6`}>
              Continue to review
              <ArrowRight size={18} strokeWidth={STROKE} />
            </button>
          </form>
        </div>

        {/* Right: limit, scheduled, recent */}
        <aside className="space-y-6">
          <section className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-headline-sm text-ink">Daily transfer limit</h2>
              <ShieldCheck size={20} strokeWidth={STROKE} className="text-ink-muted" />
            </div>
            <p className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-label-lg tabular-nums text-ink">{formatNairaWhole(usedToday)}</span>
              <span className="text-body-sm text-ink-muted">of {formatNairaWhole(DAILY_TRANSFER_LIMIT)} used</span>
            </p>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-surface-container"
              role="progressbar"
              aria-label="Daily transfer limit used"
              aria-valuemin={0}
              aria-valuemax={DAILY_TRANSFER_LIMIT}
              aria-valuenow={usedToday}
            >
              <div className="h-full rounded-full bg-teal transition-[width] duration-500" style={{ width: `${Math.min(100, (usedToday / DAILY_TRANSFER_LIMIT) * 100)}%` }} />
            </div>
            <p className="mt-2 text-body-sm text-ink-muted">{formatNairaWhole(remaining)} left today</p>
          </section>

          <section className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '140ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-headline-sm text-ink">Scheduled and recurring</h2>
              <button type="button" onClick={() => onSoon('Managing scheduled payments')} className="min-h-[44px] px-1 text-label-lg text-teal hover:underline">
                Manage
              </button>
            </div>
            <ScheduledList bare autopay={autopay} onToggle={onToggleAutopay} />
          </section>

          <section className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-headline-sm text-ink">Recent transfers</h2>
              <button type="button" onClick={onSeeAll} className="min-h-[44px] px-1 text-label-lg text-teal hover:underline">
                See all
              </button>
            </div>
            {recent.length === 0 ? (
              <p className="flex items-center gap-2 py-3 text-body-md text-ink-muted">
                <CircleCheck size={18} strokeWidth={STROKE} />
                No transfers yet
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {recent.map(t => {
                  const name = t.merchant.replace(/^Transfer to /, '');
                  return (
                    <li key={t.key} className="flex items-center gap-3 py-3">
                      <Avatar name={name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-label-lg text-ink">{name}</span>
                        <span className="block text-body-sm text-ink-muted">{formatRelative(t.date)}</span>
                      </span>
                      <span className="text-label-lg tabular-nums text-money-out">−{formatNaira(-t.amount)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
