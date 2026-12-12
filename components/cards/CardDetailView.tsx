'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Nfc,
  Plane,
  Snowflake,
  Truck,
  type LucideIcon,
} from 'lucide-react';

import type { Account, Card, CardSettings, TransactionCategory } from '@/lib/types';
import { getActivity } from '@/lib/data';
import { formatNairaSigned, formatNairaWhole } from '@/lib/format';
import { categoryIcons } from './categoryIcons';
import { last4, skinOf } from './skins';

const STROKE = 1.75;

export const LIMIT_MIN = 50_000;
export const LIMIT_MAX = 2_000_000;
const LIMIT_STEP = 10_000;

const settingRows: { key: keyof CardSettings; label: string; hint: string; icon: LucideIcon }[] = [
  { key: 'onlinePayments', label: 'Online payments', hint: 'Websites and in-app checkouts', icon: Globe },
  { key: 'contactless', label: 'Contactless', hint: 'Tap to pay at POS terminals', icon: Nfc },
  { key: 'international', label: 'International payments', hint: 'Foreign currency and overseas merchants', icon: Plane },
  { key: 'atmWithdrawals', label: 'ATM withdrawals', hint: 'Cash at local ATMs', icon: Banknote },
];

export type Toast = { message: string; action?: { label: string; run: () => void } };

// ---------------------------------------------------------------- shared logic

/** Seconds left while the full card number shows; hides it when time is up. */
export function useRevealClock(revealedUntil: number, onHide: () => void) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!revealedUntil) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= revealedUntil) onHide();
    }, 1000);
    return () => clearInterval(id);
  }, [revealedUntil, onHide]);
  return {
    revealed: revealedUntil > now,
    revealLeft: Math.max(0, Math.ceil((revealedUntil - now) / 1000)),
  };
}

/** Freeze, switches, copy number and limits for one card, with toasts. */
export function useCardActions({
  card,
  revealed,
  onHide,
  onUpdate,
  onToast,
}: {
  card: Card;
  revealed: boolean;
  onHide: () => void;
  onUpdate: (patch: (c: Card) => Partial<Card>) => void;
  onToast: (toast: Toast) => void;
}) {
  const toggleFreeze = () => {
    const freezing = !card.frozen;
    onUpdate(c => ({ frozen: !c.frozen }));
    if (freezing && revealed) onHide();
    onToast({
      message: freezing ? 'Card frozen' : 'Card unfrozen',
      action: { label: 'Undo', run: () => onUpdate(() => ({ frozen: !freezing })) },
    });
  };

  const toggleSetting = (key: keyof CardSettings) => {
    const label = settingRows.find(r => r.key === key)?.label ?? 'Setting';
    const next = !card.settings[key];
    onUpdate(c => ({ settings: { ...c.settings, [key]: next } }));
    onToast({ message: `${label} turned ${next ? 'on' : 'off'}` });
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(card.fullPan.replace(/\s/g, ''));
      onToast({ message: 'Card number copied' });
    } catch {
      onToast({ message: "Couldn't copy. Use Show details instead." });
    }
  };

  return { toggleFreeze, toggleSetting, copyNumber };
}

/** Card payments from the account, newest first. */
export function useCardPayments(account: Account, count: number) {
  return useMemo(
    () =>
      getActivity(account)
        .filter(m => m.amount < 0 && m.channel === 'card')
        .slice(0, count),
    [account, count],
  );
}

// ---------------------------------------------------------------- pieces

/** The card itself: skin, number (full when revealed), holder, expiry. */
export function CardFace({
  card,
  index,
  revealed,
  compact = false,
  status,
}: {
  card: Card;
  index: number;
  revealed: boolean;
  /** Smaller type, for the desktop card picker. */
  compact?: boolean;
  /** Small pill under the name, e.g. "Active". */
  status?: string;
}) {
  const skin = skinOf(card, index);
  return (
    <div className="relative">
      <div
        className={`relative aspect-[1.66] overflow-hidden rounded-2xl transition-[filter,opacity] duration-300 ${compact ? 'p-5' : 'p-6'} ${skin.bg} ${skin.text} ${
          card.frozen ? 'opacity-60 blur-[2px] grayscale' : ''
        }`}
      >
        <span className="card-grain pointer-events-none absolute inset-0" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className={`block truncate font-heading ${compact ? 'text-label-lg' : 'text-headline-md'}`}>{skin.name}</span>
            {status && (
              <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-label-sm ${skin.badge}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                {status}
              </span>
            )}
          </div>
          <span className={`text-label-md ${skin.sub}`}>Bankist</span>
        </div>
        {!compact && <span className="relative mt-4 block h-8 w-11 rounded-md border border-white/25 bg-white/15" />}
        <p
          className={`relative font-heading tabular-nums tracking-[0.12em] ${compact ? 'mt-6 text-headline-sm' : 'mt-4 text-headline-md'}`}
          aria-live="polite"
        >
          {revealed ? card.fullPan : `•••• •••• •••• ${last4(card)}`}
        </p>
        <div className="relative mt-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className={`text-label-md ${skin.sub}`}>Cardholder</p>
            <p className="truncate text-label-lg capitalize">{card.holder.toLowerCase()}</p>
          </div>
          {revealed && (
            <div className="tw-enter">
              <p className={`text-label-md ${skin.sub}`}>CVV</p>
              <p className="text-label-lg tabular-nums">{card.cvv}</p>
            </div>
          )}
          <div className="text-right">
            <p className={`text-label-md ${skin.sub}`}>Expires</p>
            <p className="text-label-lg tabular-nums">{card.expiry}</p>
          </div>
        </div>
      </div>
      {card.frozen && (
        <span className="tw-dot absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-label-lg text-ink shadow-sm">
          <Snowflake size={18} strokeWidth={STROKE} className="text-teal" />
          Frozen
        </span>
      )}
    </div>
  );
}

/** On/off switches for where the card works. */
export function CardControls({
  card,
  onToggle,
  bare = false,
}: {
  card: Card;
  onToggle: (key: keyof CardSettings) => void;
  /** Without the card border (when already inside a card). */
  bare?: boolean;
}) {
  return (
    <ul className={`divide-y divide-line ${bare ? '' : 'rounded-2xl border border-line bg-card px-4'}`}>
      {settingRows.map(row => {
        const Icon = row.icon;
        const on = !!card.settings[row.key];
        const id = `setting-${card.id}-${row.key}`;
        return (
          <li key={row.key} className="flex min-h-[64px] items-center gap-3 py-3">
            {!bare && <Icon size={20} strokeWidth={STROKE} className="shrink-0 text-ink-muted" />}
            <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
              <span className="block text-body-lg text-ink">{row.label}</span>
              <span className="block text-body-sm text-ink-muted">{row.hint}</span>
            </label>
            <Switch id={id} checked={on} onChange={() => onToggle(row.key)} />
          </li>
        );
      })}
    </ul>
  );
}

type Payment = ReturnType<typeof getActivity>[number];

export function CardPayments({ payments, detailed = false }: { payments: Payment[]; detailed?: boolean }) {
  const when = (d: Date) =>
    detailed
      ? `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
      : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <ul className="mt-2 divide-y divide-line">
      {payments.map((p, i) => {
        const Icon = categoryIcons[p.category as TransactionCategory];
        return (
          <li key={p.key} className="tw-enter flex items-center gap-3 py-3" style={{ animationDelay: `${150 + i * 60}ms` }}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
              <Icon size={20} strokeWidth={STROKE} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-lg text-ink">{p.merchant}</p>
              <p className="truncate text-body-sm text-ink-muted">
                {when(p.date)}
                {detailed && p.note ? ` · ${p.note}` : ''}
              </p>
            </div>
            <span className="text-label-lg tabular-nums text-money-out">{formatNairaSigned(p.amount)}</span>
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------- phone screen

export default function CardDetailView({
  card,
  index,
  account,
  revealedUntil,
  onBack,
  onRequestReveal,
  onHide,
  onUpdate,
  onToast,
  onReplace,
  onTrackDelivery,
  onActivate,
}: {
  card: Card;
  index: number;
  account: Account;
  /** Time (ms) until which the full number is shown; 0 when hidden. */
  revealedUntil: number;
  onBack: () => void;
  onRequestReveal: () => void;
  onHide: () => void;
  onUpdate: (patch: (c: Card) => Partial<Card>) => void;
  onToast: (toast: Toast) => void;
  onReplace: () => void;
  onTrackDelivery: () => void;
  onActivate: () => void;
}) {
  const [limitDraft, setLimitDraft] = useState<number | null>(null);
  const { revealed, revealLeft } = useRevealClock(revealedUntil, onHide);
  const { toggleFreeze, toggleSetting, copyNumber } = useCardActions({ card, revealed, onHide, onUpdate, onToast });
  const payments = useCardPayments(account, 3);
  const usable = !card.status || card.status === 'active';
  const limit = limitDraft ?? card.spendingLimit;

  const commitLimit = () => {
    if (limitDraft === null || limitDraft === card.spendingLimit) return;
    const value = limitDraft;
    onUpdate(() => ({ spendingLimit: value }));
    setLimitDraft(null);
    onToast({ message: `Monthly limit set to ${formatNairaWhole(value)}` });
  };

  const spentPct = Math.min(100, ((card.spendingUsed - LIMIT_MIN) / (LIMIT_MAX - LIMIT_MIN)) * 100);
  const limitPct = ((limit - LIMIT_MIN) / (LIMIT_MAX - LIMIT_MIN)) * 100;
  const overLimit = card.spendingUsed > limit;

  return (
    <div className="tw-slide-in mx-auto max-w-[28rem] px-4 pb-10 lg:max-w-[40rem]">
      {/* Header */}
      <div className="flex items-center gap-2 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to cards"
          className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
        >
          <ArrowLeft size={24} strokeWidth={STROKE} />
        </button>
        <h1 className="font-heading text-headline-sm text-ink">Card details</h1>
      </div>

      <div className="mt-1">
        <CardFace card={card} index={index} revealed={revealed} />
      </div>
      {revealed && (
        <p className="mt-2 text-center text-body-sm text-ink-muted">
          Details hide in <span className="tabular-nums">0:{String(revealLeft).padStart(2, '0')}</span>
        </p>
      )}

      <CardNotices card={card} onTrackDelivery={onTrackDelivery} onActivate={onActivate} />

      {/* Actions */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <ActionTile
          label={revealed ? 'Hide details' : 'Show details'}
          icon={revealed ? EyeOff : Eye}
          onClick={revealed ? onHide : onRequestReveal}
          disabled={card.frozen || !usable}
        />
        <ActionTile label="Copy number" icon={Copy} onClick={copyNumber} disabled={!usable} />
        <ActionTile
          label={card.frozen ? 'Unfreeze' : 'Freeze'}
          icon={Snowflake}
          onClick={toggleFreeze}
          highlight={card.frozen}
          disabled={!usable}
        />
      </div>

      <div className="mt-5">
        <CardControls card={card} onToggle={toggleSetting} />
      </div>

      {/* Monthly limit */}
      <section className="mt-5 rounded-2xl border border-line bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-headline-sm text-ink">Monthly spending limit</h2>
          {limitDraft !== null && <span className="text-label-md text-teal">Release to save</span>}
        </div>
        <div className="relative mt-5 h-6">
          {/* Track: light = room left, teal = already spent */}
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-surface-container-high" />
          <div
            className={`absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full ${overLimit ? 'bg-danger/60' : 'bg-secondary-fixed-dim'}`}
            style={{ width: `${Math.max(0, spentPct)}%` }}
          />
          <div
            className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-teal shadow"
            style={{ left: `${limitPct}%` }}
          />
          <input
            type="range"
            min={LIMIT_MIN}
            max={LIMIT_MAX}
            step={LIMIT_STEP}
            value={limit}
            aria-label="Monthly spending limit"
            aria-valuetext={formatNairaWhole(limit)}
            onChange={e => setLimitDraft(Number(e.target.value))}
            onPointerUp={commitLimit}
            onKeyUp={commitLimit}
            onBlur={commitLimit}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-body-md tabular-nums">
          <span className={overLimit ? 'text-danger' : 'text-ink-muted'}>{formatNairaWhole(card.spendingUsed)} spent</span>
          <span className="text-label-lg text-ink">{formatNairaWhole(limit)} limit</span>
        </div>
      </section>

      {/* Transactions */}
      <section className="mt-5 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-heading text-headline-sm text-ink">Card transactions</h2>
        {!usable || payments.length === 0 ? (
          <p className="mt-3 text-body-md text-ink-muted">No payments on this card yet.</p>
        ) : (
          <CardPayments payments={payments} />
        )}
      </section>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onReplace}
          className="min-h-[44px] rounded-full px-4 text-label-lg text-danger outline-none hover:bg-error-container/50 focus-visible:ring-2 focus-visible:ring-danger"
        >
          Report lost or stolen
        </button>
      </div>
    </div>
  );
}

export function CardNotices({
  card,
  onTrackDelivery,
  onActivate,
}: {
  card: Card;
  onTrackDelivery: () => void;
  onActivate: () => void;
}) {
  if (card.status === 'pending-delivery') {
    return (
      <Notice
        text="Your card is on its way. You can use it once it arrives and is activated."
        action="Track delivery"
        icon={Truck}
        onClick={onTrackDelivery}
      />
    );
  }
  if (card.status === 'needs-activation') {
    return <Notice text="Your card has arrived. Activate it to start paying." action="Activate card" onClick={onActivate} />;
  }
  return null;
}

export function ActionTile({
  label,
  icon: Icon,
  onClick,
  highlight = false,
  disabled = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  highlight?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 text-center outline-none transition duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        highlight
          ? 'border-saffron bg-saffron text-ink hover:brightness-95'
          : 'border-line bg-card text-ink hover:border-teal/40 hover:bg-secondary-container/20'
      }`}
    >
      <Icon size={24} strokeWidth={STROKE} className={highlight ? 'text-ink' : 'text-teal'} />
      <span className={highlight ? 'text-label-lg' : 'text-body-md'}>{label}</span>
    </button>
  );
}

function Switch({ id, checked, onChange }: { id: string; checked: boolean; onChange: () => void }) {
  return (
    <span className="relative inline-flex shrink-0">
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="h-8 w-14 rounded-full bg-surface-container-highest transition-colors duration-200 peer-checked:bg-teal peer-focus-visible:ring-2 peer-focus-visible:ring-teal peer-focus-visible:ring-offset-2"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-6"
      />
    </span>
  );
}

function Notice({
  text,
  action,
  icon: Icon,
  onClick,
}: {
  text: string;
  action: string;
  icon?: LucideIcon;
  onClick: () => void;
}) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-secondary-container/30 p-4">
      {Icon && <Icon size={22} strokeWidth={STROKE} className="shrink-0 text-teal" />}
      <p className="flex-1 text-body-md text-ink">{text}</p>
      <button
        type="button"
        onClick={onClick}
        className="min-h-[44px] shrink-0 rounded-full bg-petrol px-4 text-label-lg text-white outline-none hover:bg-primary focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      >
        {action}
      </button>
    </div>
  );
}
