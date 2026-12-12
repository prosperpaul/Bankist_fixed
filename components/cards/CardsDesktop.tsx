'use client';

import { useMemo, useState } from 'react';
import { CreditCard, Eye, EyeOff, KeyRound, Plus, RefreshCw, Snowflake } from 'lucide-react';

import type { Account, Card } from '@/lib/types';
import { getActivity } from '@/lib/data';
import { formatNairaWhole } from '@/lib/format';
import { weakPinReason } from '@/lib/pinRules';
import { Sheet } from '@/components/ui/Sheet';
import PinPad from '@/components/ui/PinPad';
import {
  ActionTile,
  CardControls,
  CardFace,
  CardNotices,
  CardPayments,
  LIMIT_MAX,
  LIMIT_MIN,
  useCardActions,
  useCardPayments,
  useRevealClock,
  type Toast,
} from './CardDetailView';
import { cardBadge, last4, skinOf } from './skins';

const STROKE = 1.75;
const DAILY_MIN = 10_000;
const DAILY_MAX = 1_000_000;

export const dailyLimitOf = (card: Card) => card.dailyLimit ?? Math.min(card.spendingLimit, 250_000);

/**
 * Cards on desktop: every card on the left with the selected card's actions
 * and payments; its controls and limits on the right.
 */
export default function CardsDesktop({
  account,
  cards,
  selectedId,
  revealedUntil,
  onSelect,
  onAdd,
  onRequestReveal,
  onHide,
  onUpdate,
  onToast,
  onReplace,
  onTrackDelivery,
  onActivate,
  onSeeAll,
}: {
  account: Account;
  cards: Card[];
  selectedId: string | null;
  revealedUntil: number;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRequestReveal: (id: string) => void;
  onHide: () => void;
  onUpdate: (id: string, patch: (c: Card) => Partial<Card>) => void;
  onToast: (t: Toast) => void;
  onReplace: (id: string) => void;
  onTrackDelivery: (id: string) => void;
  onActivate: (id: string) => void;
  onSeeAll: () => void;
}) {
  const [sheet, setSheet] = useState<'limits' | 'pin' | null>(null);
  const [now] = useState(() => Date.now());
  const index = Math.max(0, cards.findIndex(c => c.id === selectedId));
  const card = cards[index] ?? null;
  const active = cards.filter(c => !c.frozen && (!c.status || c.status === 'active')).length;

  return (
    <main className="mx-auto max-w-[76rem] px-8 pb-12 pt-8">
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className="font-heading text-headline-lg text-ink">Cards</h1>
          <p className="mt-1 text-body-lg text-ink-muted">Your physical and virtual cards, where they work, and how much they can spend.</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-petrol px-6 text-label-lg text-white outline-none transition hover:bg-primary active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          <Plus size={20} strokeWidth={STROKE} />
          New card
        </button>
      </div>

      {!card ? (
        <div className="mt-8 rounded-2xl border border-line bg-card p-10 text-center">
          <CreditCard size={28} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
          <p className="text-label-lg text-ink">No cards yet</p>
          <p className="text-body-sm text-ink-muted">Add a virtual card to start paying online.</p>
        </div>
      ) : (
        <SelectedCard
          key={card.id}
          account={account}
          cards={cards}
          card={card}
          index={index}
          activeCount={active}
          now={now}
          revealedUntil={revealedUntil}
          onSelect={onSelect}
          onRequestReveal={() => onRequestReveal(card.id)}
          onHide={onHide}
          onUpdate={patch => onUpdate(card.id, patch)}
          onToast={onToast}
          onReplace={() => onReplace(card.id)}
          onTrackDelivery={() => onTrackDelivery(card.id)}
          onActivate={() => onActivate(card.id)}
          onSeeAll={onSeeAll}
          onOpenSheet={setSheet}
        />
      )}

      {card && sheet === 'limits' && (
        <LimitsSheet
          card={card}
          onClose={() => setSheet(null)}
          onSave={(daily, monthly) => {
            onUpdate(card.id, () => ({ dailyLimit: daily, spendingLimit: monthly }));
            setSheet(null);
            onToast({ message: 'Spending limits updated' });
          }}
        />
      )}
      {card && sheet === 'pin' && (
        <CardPinSheet
          onClose={() => setSheet(null)}
          onDone={() => {
            setSheet(null);
            onToast({ message: `PIN changed for the card ending ${last4(card)}` });
          }}
        />
      )}
    </main>
  );
}

function SelectedCard({
  account,
  cards,
  card,
  index,
  activeCount,
  now,
  revealedUntil,
  onSelect,
  onRequestReveal,
  onHide,
  onUpdate,
  onToast,
  onReplace,
  onTrackDelivery,
  onActivate,
  onSeeAll,
  onOpenSheet,
}: {
  account: Account;
  cards: Card[];
  card: Card;
  index: number;
  activeCount: number;
  now: number;
  revealedUntil: number;
  onSelect: (id: string) => void;
  onRequestReveal: () => void;
  onHide: () => void;
  onUpdate: (patch: (c: Card) => Partial<Card>) => void;
  onToast: (t: Toast) => void;
  onReplace: () => void;
  onTrackDelivery: () => void;
  onActivate: () => void;
  onSeeAll: () => void;
  onOpenSheet: (s: 'limits' | 'pin') => void;
}) {
  const { revealed, revealLeft } = useRevealClock(revealedUntil, onHide);
  const { toggleFreeze, toggleSetting } = useCardActions({ card, revealed, onHide, onUpdate, onToast });
  const payments = useCardPayments(account, 4);
  const usable = !card.status || card.status === 'active';
  const skin = skinOf(card, index);

  // Card payments made today count towards the daily limit.
  const spentToday = useMemo(() => {
    const today = new Date().toDateString();
    return getActivity(account)
      .filter(t => t.amount < 0 && t.channel === 'card' && t.date.toDateString() === today)
      .reduce((s, t) => s - t.amount, 0);
  }, [account]);

  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)_26rem] items-start gap-6">
      <div className="space-y-6">
        {/* Card picker and actions */}
        <section aria-label="My cards" className="tw-enter rounded-2xl border border-line bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-headline-sm text-ink">My cards</h2>
            <span className="text-body-md text-ink-muted">
              {activeCount} active {activeCount === 1 ? 'card' : 'cards'}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4" role="radiogroup" aria-label="Choose a card">
            {cards.map((c, i) => {
              const on = c.id === card.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onSelect(c.id)}
                  className={`rounded-[20px] p-1 text-left outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-teal ${
                    on ? 'ring-2 ring-petrol' : 'opacity-80 hover:-translate-y-1 hover:opacity-100'
                  }`}
                >
                  <CardFace card={c} index={i} revealed={on && revealed} compact status={cardBadge(c, now)} />
                </button>
              );
            })}
          </div>
          {revealed && (
            <p className="mt-3 text-center text-body-sm text-ink-muted">
              Details hide in <span className="tabular-nums">0:{String(revealLeft).padStart(2, '0')}</span>
            </p>
          )}

          <CardNotices card={card} onTrackDelivery={onTrackDelivery} onActivate={onActivate} />

          <div className="mt-5 grid grid-cols-4 gap-3 border-t border-line pt-5">
            <ActionTile
              label={card.frozen ? 'Unfreeze' : 'Freeze card'}
              icon={Snowflake}
              onClick={toggleFreeze}
              highlight={card.frozen}
              disabled={!usable}
            />
            <ActionTile
              label={revealed ? 'Hide details' : 'Show details'}
              icon={revealed ? EyeOff : Eye}
              onClick={revealed ? onHide : onRequestReveal}
              disabled={card.frozen || !usable}
            />
            <ActionTile label="Change PIN" icon={KeyRound} onClick={() => onOpenSheet('pin')} disabled={!usable || card.type === 'virtual'} />
            <ActionTile label="Replace card" icon={RefreshCw} onClick={onReplace} />
          </div>
        </section>

        <section aria-label="Recent card transactions" className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '80ms' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-headline-sm text-ink">Recent card transactions</h2>
            <button
              type="button"
              onClick={onSeeAll}
              className="min-h-[40px] rounded-full px-2 text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal"
            >
              See all
            </button>
          </div>
          {!usable || payments.length === 0 ? (
            <p className="mt-3 text-body-md text-ink-muted">No payments on this card yet.</p>
          ) : (
            <CardPayments payments={payments} detailed />
          )}
        </section>
      </div>

      <div className="space-y-6">
        <section aria-label="Card controls" className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '40ms' }}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-heading text-headline-sm text-ink">Card controls</h2>
            <span className="shrink-0 rounded-full bg-secondary-container px-3 py-1 text-label-sm text-on-secondary-fixed-variant">
              {skin.name} •••• {last4(card)}
            </span>
          </div>
          <p className="mt-1 text-body-md text-ink-muted">Where and how this card can be used.</p>
          <div className="mt-2">
            <CardControls card={card} onToggle={toggleSetting} bare />
          </div>
        </section>

        <section aria-label="Spending limits" className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: '120ms' }}>
          <h2 className="font-heading text-headline-sm text-ink">Spending limits</h2>
          <LimitBar label="Daily spend limit" used={spentToday} limit={dailyLimitOf(card)} />
          <LimitBar label="Monthly spend limit" used={card.spendingUsed} limit={card.spendingLimit} />
          <button
            type="button"
            onClick={() => onOpenSheet('limits')}
            disabled={!usable}
            className="mt-6 min-h-[52px] w-full rounded-full border border-petrol text-label-lg text-petrol outline-none transition hover:bg-secondary-container/30 focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-40"
          >
            Edit limits
          </button>
        </section>
      </div>
    </div>
  );
}

function LimitBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = limit > 0 ? used / limit : 0;
  const tone = pct > 1 ? 'bg-danger' : pct >= 0.85 ? 'bg-warning' : 'bg-teal';
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-3 text-body-md">
        <span className="text-ink-muted">{label}</span>
        <span className="tabular-nums text-ink">
          <span className="font-semibold">{formatNairaWhole(used)}</span> / {formatNairaWhole(limit)}
        </span>
      </div>
      <div
        className="mt-2 h-2.5 rounded-full bg-surface-container-high"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
      >
        <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${tone}`} style={{ width: `${Math.min(100, pct * 100)}%` }} />
      </div>
      {pct > 1 && <p className="mt-1 text-body-sm text-danger">Over the limit: new payments will be declined.</p>}
    </div>
  );
}

function LimitsSheet({
  card,
  onClose,
  onSave,
}: {
  card: Card;
  onClose: () => void;
  onSave: (daily: number, monthly: number) => void;
}) {
  const [daily, setDaily] = useState(dailyLimitOf(card));
  const [monthly, setMonthly] = useState(card.spendingLimit);
  const invalid = daily > monthly;

  return (
    <Sheet label="Spending limits" onClose={onClose}>
      <LimitSlider label="Daily limit" value={daily} min={DAILY_MIN} max={DAILY_MAX} step={5_000} onChange={setDaily} />
      <LimitSlider label="Monthly limit" value={monthly} min={LIMIT_MIN} max={LIMIT_MAX} step={10_000} onChange={setMonthly} />
      <p className={`mt-4 min-h-5 text-body-sm ${invalid ? 'text-danger' : 'text-ink-muted'}`}>
        {invalid ? 'The daily limit can’t be more than the monthly limit.' : 'New limits apply straight away.'}
      </p>
      <button
        type="button"
        disabled={invalid}
        onClick={() => onSave(daily, monthly)}
        className="mt-4 min-h-[52px] w-full rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50"
      >
        Save limits
      </button>
    </Sheet>
  );
}

function LimitSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="mt-4 block first:mt-0">
      <span className="flex items-center justify-between">
        <span className="text-body-lg text-ink">{label}</span>
        <span className="font-heading text-headline-sm tabular-nums text-ink">{formatNairaWhole(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        aria-valuetext={formatNairaWhole(value)}
        className="mt-3 w-full accent-teal"
      />
      <span className="flex justify-between text-body-sm text-ink-muted">
        <span>{formatNairaWhole(min)}</span>
        <span>{formatNairaWhole(max)}</span>
      </span>
    </label>
  );
}

/** New card PIN for ATMs and POS terminals (separate from the app passcode). */
function CardPinSheet({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [step, setStep] = useState<'new' | 'confirm'>('new');
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);

  const fail = (message: string) => {
    setPin('');
    setError(message);
    setShake(s => s + 1);
  };

  const complete = (value: string) => {
    if (step === 'new') {
      const weak = weakPinReason(value);
      if (weak) return fail(weak);
      setFirst(value);
      setPin('');
      setStep('confirm');
      return;
    }
    if (value !== first) {
      setStep('new');
      return fail("Those didn't match. Choose the new PIN again.");
    }
    onDone();
  };

  return (
    <Sheet label="Change card PIN" onClose={onClose}>
      <div key={step} className="tw-slide-in">
        <p className="text-center text-label-md text-ink-muted">{step === 'new' ? 'Step 1 of 2' : 'Step 2 of 2'}</p>
        <p className="mb-1 mt-1 text-center font-heading text-headline-sm text-ink">
          {step === 'new' ? 'Choose a new card PIN' : 'Enter it again'}
        </p>
        <p className="mb-5 text-center text-body-sm text-ink-muted">For ATMs and card machines. Your app passcode stays the same.</p>
        <PinPad
          value={pin}
          onChange={v => {
            setPin(v);
            if (v) setError('');
          }}
          onComplete={complete}
          error={error}
          shakeKey={shake}
        />
      </div>
    </Sheet>
  );
}
