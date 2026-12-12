'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Car,
  CircleDollarSign,
  Eye,
  EyeOff,
  Film,
  Nfc,
  Plus,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  User,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import type { Account, Card, TransactionCategory } from '@/lib/types';
import { getActivity, getCardsFor } from '@/lib/data';
import { formatNaira, formatNairaSigned, formatNairaWhole } from '@/lib/format';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';

interface DashboardProps {
  currentAccount: Account;
  timer: number;
  onLogout: () => void;
  onNavigateToTransfer: () => void;
  onNavigateToLoans: () => void;
  onNavigateToSettings: () => void;
  onNavigateToAnalytics: () => void;
  onNavigateToGoals: () => void;
  onNavigateToCards: () => void;
  onNavigateToSupport: () => void;
  onNavigateToRewards: () => void;
  onNavigateToInvestments: () => void;
  /** Open Transactions; with a key, open that transaction's details. */
  onNavigateToTransactions?: (key?: number) => void;
  /** Go straight to choosing who to pay. */
  onNavigateToSend?: () => void;
  /** Bottom-bar destinations. When given, used instead of the separate callbacks. */
  onNavigate?: (target: NavTarget) => void;
}

// Design rule: thin 1.75px line icons everywhere.
const STROKE = 1.75;
const HIDDEN = '₦ ••••••';
const HIDE_KEY = 'bankist:hide-amounts';

const categoryInfo: Record<TransactionCategory, { label: string; icon: LucideIcon }> = {
  food: { label: 'Dining', icon: Utensils },
  shopping: { label: 'Shopping', icon: ShoppingBag },
  transport: { label: 'Transport', icon: Car },
  income: { label: 'Income', icon: Wallet },
  bills: { label: 'Bills', icon: Receipt },
  entertainment: { label: 'Entertainment', icon: Film },
  transfer: { label: 'Transfer', icon: User },
  other: { label: 'Other', icon: CircleDollarSign },
};

// The three card skins from the design.
const cardSkins = [
  { name: 'Petrol Tide', bg: 'from-petrol to-teal', text: 'text-white', sub: 'text-primary-fixed' },
  { name: 'Saffron Dune', bg: 'from-saffron to-saffron-deep', text: 'text-ink', sub: 'text-on-tertiary-fixed-variant' },
  { name: 'Lilac Dusk', bg: 'from-lilac-deep to-lilac-night', text: 'text-white', sub: 'text-lilac' },
];

const DAY = 24 * 60 * 60 * 1000;

// "Hide amounts" is remembered in the browser. This small store lets React read
// it safely (the server always assumes "shown") and stay in sync across tabs.
const hideListeners = new Set<() => void>();
function subscribeHidden(cb: () => void) {
  hideListeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    hideListeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
function setHiddenStored(value: boolean) {
  localStorage.setItem(HIDE_KEY, value ? '1' : '0');
  hideListeners.forEach(cb => cb());
}
const noopSubscribe = () => () => {};

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function dayLabel(date: Date, now: Date) {
  if (sameDay(date, now)) return 'Today';
  if (sameDay(date, new Date(now.getTime() - DAY))) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
}

/** Counts from 0 up to `target` once, unless the user prefers reduced motion. */
function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = reduced ? 0 : duration;
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = ms === 0 ? 1 : Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(target * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

export default function Dashboard({
  currentAccount,
  timer,
  onLogout,
  onNavigateToTransfer,
  onNavigateToLoans,
  onNavigateToSettings,
  onNavigateToAnalytics,
  onNavigateToGoals,
  onNavigateToCards,
  onNavigateToSupport,
  onNavigateToRewards,
  onNavigateToInvestments,
  onNavigateToTransactions,
  onNavigateToSend,
  onNavigate,
}: DashboardProps) {
  const hidden = useSyncExternalStore(
    subscribeHidden,
    () => localStorage.getItem(HIDE_KEY) === '1',
    () => false,
  );
  // The hour is only known in the browser; the server renders a neutral "Hello".
  const hour = useSyncExternalStore<number | null>(
    noopSubscribe,
    () => new Date().getHours(),
    () => null,
  );
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const toggleHidden = () => setHiddenStored(!hidden);

  const firstName = currentAccount.owner.split(' ')[0] || 'there';
  const initials = currentAccount.owner
    .split(' ')
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const greeting =
    hour === null ? 'Hello' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Newest transaction is last in the array; give each one its date and details.
  const movements = useMemo(() => getActivity(currentAccount), [currentAccount]);

  const now = useMemo(() => new Date(), []);
  const monthNet = movements
    .filter(m => now.getTime() - m.date.getTime() < 30 * DAY)
    .reduce((sum, m) => sum + m.amount, 0);

  const cards = useMemo(() => getCardsFor(currentAccount), [currentAccount]);

  const comingSoon = (what: string) => setToast(`${what} is coming soon`);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pb-32">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 lg:px-8">
          <h1 className="font-heading text-headline-sm text-ink">
            {greeting}, {firstName}
          </h1>
          <div className="flex items-center gap-1">
            <IconButton label={hidden ? 'Show amounts' : 'Hide amounts'} onClick={toggleHidden}>
              {hidden ? <EyeOff size={22} strokeWidth={STROKE} /> : <Eye size={22} strokeWidth={STROKE} />}
            </IconButton>
            <IconButton label="Notifications" onClick={() => setToast('You have no new notifications')}>
              <Bell size={22} strokeWidth={STROKE} />
            </IconButton>
            <button
              type="button"
              onClick={onNavigateToSettings}
              aria-label="Your profile and settings"
              className="ml-1 flex h-11 w-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-fixed text-label-lg text-on-secondary-fixed transition-transform duration-150 active:scale-95">
                {initials}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[28rem] px-4 pt-5 lg:grid lg:max-w-6xl lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-8">
        <div className="space-y-6 lg:col-span-7">
          <BalanceBlock balance={currentAccount.balance} monthNet={monthNet} hidden={hidden} />

          {/* Quick actions — Send is the one saffron "key action" on this screen */}
          <section aria-label="Quick actions" className="tw-enter grid grid-cols-5 gap-2" style={{ animationDelay: '80ms' }}>
            <QuickAction label="Send" icon={ArrowUp} primary onClick={onNavigateToSend ?? onNavigateToTransfer} />
            <QuickAction label="Request" icon={ArrowDown} onClick={onNavigateToTransfer} />
            <QuickAction label="Bills" icon={Receipt} onClick={() => comingSoon('Paying bills')} />
            <QuickAction label="Top up" icon={Plus} onClick={() => comingSoon('Top up')} />
            <QuickAction label="Exchange" icon={RefreshCw} onClick={() => comingSoon('Exchange')} />
          </section>

          <CardsCarousel cards={cards} onOpen={onNavigateToCards} />

          <SpendingPulse movements={movements} now={now} hidden={hidden} />
        </div>

        <div className="mt-6 lg:col-span-5 lg:mt-0">
          <RecentActivity
            movements={movements.slice(0, 6)}
            now={now}
            hidden={hidden}
            onSeeAll={() => (onNavigateToTransactions ?? onNavigateToAnalytics)()}
            onOpen={key => onNavigateToTransactions?.(key)}
          />
        </div>
      </main>

      <AppNav
        active="home"
        timer={timer}
        onNavigate={target => {
          if (onNavigate) return onNavigate(target);
          const go: Partial<Record<NavTarget, () => void>> = {
            home: () => {},
            cards: onNavigateToCards,
            transfer: onNavigateToTransfer,
            analytics: onNavigateToAnalytics,
            loans: onNavigateToLoans,
            goals: onNavigateToGoals,
            investments: onNavigateToInvestments,
            rewards: onNavigateToRewards,
            support: onNavigateToSupport,
            security: onNavigateToSettings,
            logout: onLogout,
          };
          go[target]?.();
        }}
      />

      {toast && (
        <div
          role="status"
          className="tw-toast fixed bottom-28 left-1/2 z-50 rounded-full bg-inverse-surface px-4 py-2.5 text-label-lg text-inverse-on-surface shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted outline-none transition duration-150 hover:bg-surface-container active:scale-95 focus-visible:ring-2 focus-visible:ring-teal"
    >
      {children}
    </button>
  );
}

function BalanceBlock({ balance, monthNet, hidden }: { balance: number; monthNet: number; hidden: boolean }) {
  const shown = useCountUp(balance);
  const [whole, cents] = formatNaira(shown).split('.');
  const up = monthNet >= 0;
  const Trend = up ? TrendingUp : TrendingDown;

  return (
    <section aria-label="Total balance" className="tw-enter space-y-1.5">
      <p className="text-label-md text-ink-muted">Total balance</p>
      <p className="font-heading text-display-lg-mobile tabular-nums text-ink lg:text-display-lg" aria-live="polite">
        {hidden ? (
          HIDDEN
        ) : (
          <>
            {whole}
            <span className="text-headline-sm font-normal text-ink-muted">.{cents}</span>
          </>
        )}
      </p>
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-md ${
          up ? 'bg-secondary-container/50 text-on-secondary-container' : 'bg-error-container/60 text-money-out'
        }`}
      >
        <Trend size={14} strokeWidth={STROKE} />
        {hidden ? 'Hidden' : `${formatNairaSigned(monthNet)} this month`}
      </span>
    </section>
  );
}

function QuickAction({
  label,
  icon: Icon,
  onClick,
  primary = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-1.5 outline-none">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full transition duration-150 group-hover:-translate-y-0.5 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-teal group-focus-visible:ring-offset-2 ${
          primary ? 'bg-saffron text-ink' : 'bg-petrol text-white'
        }`}
      >
        <Icon size={22} strokeWidth={STROKE} />
      </span>
      <span className="text-label-md text-ink">{label}</span>
    </button>
  );
}

function CardsCarousel({ cards, onOpen }: { cards: Card[]; onOpen: () => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const step = el.scrollWidth / cards.length;
    setActive(Math.round(el.scrollLeft / step));
  };

  const goTo = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: (el.scrollWidth / cards.length) * i, behavior: 'smooth' });
  };

  return (
    <section aria-label="Your cards" className="tw-enter" style={{ animationDelay: '160ms' }}>
      <div
        ref={scroller}
        onScroll={onScroll}
        className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {cards.map((card, i) => {
          const skin = cardSkins[i % cardSkins.length];
          return (
            <button
              key={card.id}
              type="button"
              onClick={onOpen}
              aria-label={`${card.brandName} card ending ${card.maskedPan.slice(-4)}, open cards`}
              className={`relative flex h-[180px] w-[308px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-left outline-none transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${skin.bg} ${skin.text}`}
            >
              <span className="card-grain pointer-events-none absolute inset-0" />
              <span className="relative flex items-center justify-between">
                <span className="font-heading text-headline-sm">Bankist</span>
                <span className={`text-label-md ${skin.sub}`}>
                  {card.status === 'pending-delivery' ? 'Arriving soon' : skin.name}
                </span>
              </span>
              <span className="relative flex items-center gap-3">
                <span className="h-6 w-9 rounded bg-tertiary-fixed/80 ring-1 ring-black/10" />
                <Nfc size={20} strokeWidth={STROKE} className="opacity-80" />
              </span>
              <span className="relative flex items-end justify-between">
                <span>
                  <span className={`block text-label-sm ${skin.sub}`}>
                    {card.type === 'virtual' ? 'Virtual card' : 'Card number'}
                  </span>
                  <span className="block text-body-lg tabular-nums tracking-wider">•••• {card.maskedPan.slice(-4)}</span>
                </span>
                <span className="text-label-md tabular-nums opacity-90">{card.expiry}</span>
              </span>
            </button>
          );
        })}
      </div>
      {cards.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              aria-label={`Show card ${i + 1}`}
              onClick={() => goTo(i)}
              className="flex h-6 items-center px-0.5"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? 'w-5 bg-teal' : 'w-1.5 bg-line'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

type Movement = { amount: number; merchant: string; category: TransactionCategory; date: Date; key: number; note?: string };

function SpendingPulse({ movements, now, hidden }: { movements: Movement[]; now: Date; hidden: boolean }) {
  // Money out on each of the last 7 days, oldest first.
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * DAY);
    const out = movements
      .filter(m => m.amount < 0 && sameDay(m.date, date))
      .reduce((sum, m) => sum + Math.abs(m.amount), 0);
    return { date, out, label: date.toLocaleDateString('en-GB', { weekday: 'short' }) };
  });
  const total = days.reduce((s, d) => s + d.out, 0);
  const max = Math.max(...days.map(d => d.out), 1);
  const [selected, setSelected] = useState(6);
  const pick = days[selected];

  return (
    <section
      aria-label="Spending pulse"
      className="tw-enter space-y-4 rounded-2xl border border-line bg-card p-4"
      style={{ animationDelay: '240ms' }}
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-heading text-headline-sm text-ink">Spending pulse</h2>
          <p className="text-body-sm text-ink-muted">
            {selected === 6 ? '7-day outflow' : `${pick.label}: ${hidden ? '••••' : formatNairaWhole(pick.out)}`}
          </p>
        </div>
        <span className="text-label-lg tabular-nums text-ink">{hidden ? HIDDEN : formatNairaWhole(total)}</span>
      </div>
      <div className="grid h-28 grid-cols-7 items-end gap-2">
        {days.map((d, i) => {
          const isToday = i === 6;
          const isSelected = i === selected;
          return (
            <button
              key={d.label + i}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`${d.label}: ${formatNairaWhole(d.out)} spent`}
              aria-pressed={isSelected}
              className="group flex h-full flex-col items-center justify-end gap-1.5 outline-none"
            >
              <span
                className={`tw-bar block w-full max-w-[20px] rounded-t-lg transition-colors ${
                  isToday ? 'bg-saffron' : isSelected ? 'bg-teal' : 'bg-secondary-fixed-dim group-hover:bg-teal/70'
                }`}
                style={{
                  height: `${Math.max(6, (d.out / max) * 100)}%`,
                  animationDelay: `${300 + i * 50}ms`,
                }}
              />
              <span
                className={`text-label-sm ${isSelected ? 'font-semibold text-ink' : 'text-ink-muted'} group-focus-visible:underline`}
              >
                {d.label}
              </span>
            </button>
          );
        })}
      </div>
      {total === 0 && <p className="text-body-sm text-ink-muted">No spending in the last 7 days.</p>}
    </section>
  );
}

function RecentActivity({
  movements,
  now,
  hidden,
  onSeeAll,
  onOpen,
}: {
  movements: Movement[];
  now: Date;
  hidden: boolean;
  onSeeAll: () => void;
  onOpen: (key: number) => void;
}) {
  // Group rows under "Today", "Yesterday", etc.
  const groups: { label: string; rows: Movement[] }[] = [];
  for (const m of movements) {
    const label = dayLabel(m.date, now);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.rows.push(m);
    else groups.push({ label, rows: [m] });
  }

  let rowIndex = 0;
  return (
    <section aria-label="Recent activity" className="tw-enter space-y-4" style={{ animationDelay: '120ms' }}>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-headline-sm text-ink">Recent activity</h2>
        <button
          type="button"
          onClick={onSeeAll}
          className="rounded-full px-2 py-1 text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal"
        >
          See all
        </button>
      </div>

      {groups.length === 0 && (
        <div className="rounded-2xl border border-line bg-card p-8 text-center">
          <Receipt size={28} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
          <p className="text-label-lg text-ink">No activity yet</p>
          <p className="text-body-sm text-ink-muted">Money you send and receive will show up here.</p>
        </div>
      )}

      {groups.map(group => (
        <div key={group.label} className="space-y-2">
          <p className="text-label-md text-ink-muted">{group.label}</p>
          <ul className="divide-y divide-line/70 overflow-hidden rounded-2xl border border-line bg-card">
            {group.rows.map(m => {
              const info = categoryInfo[m.category];
              const Icon = info.icon;
              const incoming = m.amount > 0;
              const delay = 200 + rowIndex++ * 60;
              return (
                <li key={m.key} className="tw-enter" style={{ animationDelay: `${delay}ms` }}>
                  <button
                    type="button"
                    onClick={() => onOpen(m.key)}
                    className="flex w-full items-center justify-between gap-3 p-3.5 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low"
                  >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        incoming ? 'bg-lilac text-lilac-night' : 'bg-secondary-fixed text-on-secondary-fixed'
                      }`}
                    >
                      <Icon size={20} strokeWidth={STROKE} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-label-lg text-ink">{m.merchant}</p>
                        <span className="shrink-0 rounded-full bg-surface-container px-2 py-0.5 text-label-sm text-ink-muted">
                          {info.label}
                        </span>
                      </div>
                      <p className="truncate text-body-sm text-ink-muted">
                        {m.note ?? (incoming ? 'Money in' : 'Card payment')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-label-lg tabular-nums ${incoming ? 'text-money-in' : 'text-money-out'}`}
                  >
                    {hidden ? '••••' : formatNairaSigned(m.amount)}
                  </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
