'use client';

import { useMemo, useState } from 'react';
import { ArrowDownUp, CalendarDays, Check, ChevronDown, Download, MousePointerClick, Search, SearchX, X } from 'lucide-react';

import type { Account, TransactionChannel } from '@/lib/types';
import { getActivity } from '@/lib/data';
import { formatNaira, formatNairaSigned } from '@/lib/format';
import { saveCategoryOverride, useCategoryOverrides } from '@/lib/categoryOverrides';
import { downloadFile, transactionsCsv } from '@/lib/download';
import { useIsDesktop } from '@/lib/useIsDesktop';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import { categoryIcons, channelLabels } from '@/components/ui/categories';
import TransactionSheet, { TransactionDetails, type Txn } from './TransactionSheet';

const STROKE = 1.75;
const DAY = 24 * 60 * 60 * 1000;

type Filter = 'all' | 'in' | 'out' | 'pending' | TransactionChannel;
type Sort = 'newest' | 'oldest' | 'largest';
type Period = 'all' | '7d' | 'month' | 'last-month' | '3m';

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in', label: 'Money in' },
  { id: 'out', label: 'Money out' },
  { id: 'pending', label: 'Pending' },
  { id: 'card', label: 'Cards' },
  { id: 'transfer', label: 'Transfers' },
  { id: 'bill', label: 'Bills' },
];

const sorts: { id: Sort; label: string }[] = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'largest', label: 'Largest amount' },
];

const periods: { id: Period; label: string }[] = [
  { id: 'all', label: 'All time' },
  { id: '7d', label: 'Last 7 days' },
  { id: 'month', label: 'This month' },
  { id: 'last-month', label: 'Last month' },
  { id: '3m', label: 'Last 3 months' },
];

/** First and last moment of a period, or null for "all time". */
function periodRange(p: Period, now: Date): [Date, Date] | null {
  const y = now.getFullYear();
  const m = now.getMonth();
  const startOfToday = new Date(y, m, now.getDate());
  if (p === '7d') return [new Date(startOfToday.getTime() - 6 * DAY), now];
  if (p === 'month') return [new Date(y, m, 1), now];
  if (p === 'last-month') return [new Date(y, m - 1, 1), new Date(y, m, 0, 23, 59, 59, 999)];
  if (p === '3m') return [new Date(y, m - 2, 1), now];
  return null;
}

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}
function dayLabel(date: Date, now: Date) {
  if (sameDay(date, now)) return 'Today';
  if (sameDay(date, new Date(now.getTime() - DAY))) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
const time = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const amount2 = (v: number) => (v < 0 ? '-' : '+') + formatNaira(Math.abs(v));
const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function TransactionsPage({
  currentAccount,
  timer = 300,
  onNavigate,
  initialKey,
  initialQuery = '',
}: {
  currentAccount: Account;
  timer?: number;
  onNavigate: (target: NavTarget) => void;
  /** Open the details of this transaction straight away. */
  initialKey?: number;
  /** Start with this search (from the top bar search). */
  initialQuery?: string;
}) {
  const { toast, show, clear } = useToast();
  const desktop = useIsDesktop();
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [period, setPeriod] = useState<Period>('all');
  const [menu, setMenu] = useState<'sort' | 'period' | null>(null);
  const [openKey, setOpenKey] = useState<number | null>(initialKey ?? null);
  const [now] = useState(() => new Date());
  const overrides = useCategoryOverrides(currentAccount.username);

  const all: Txn[] = useMemo(
    () => getActivity(currentAccount).map(t => ({ ...t, category: overrides[t.key] ?? t.category })),
    [currentAccount, overrides],
  );

  // The date range applies first: the summary tiles describe that range.
  const inPeriod = useMemo(() => {
    const range = periodRange(period, now);
    return range ? all.filter(t => t.date >= range[0] && t.date <= range[1]) : all;
  }, [all, period, now]);

  const totals = useMemo(() => {
    const moneyIn = inPeriod.reduce((s, t) => (t.amount > 0 ? s + t.amount : s), 0);
    const moneyOut = inPeriod.reduce((s, t) => (t.amount < 0 ? s - t.amount : s), 0);
    return { moneyIn, moneyOut, net: moneyIn - moneyOut };
  }, [inPeriod]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/[₦,\s]/g, '');
    const list = inPeriod.filter(t => {
      if (q) {
        // Match the name, note or reference, or the amount ("4800", "4,800").
        const text = `${t.merchant} ${t.note ?? ''} ${t.reference ?? ''}`.toLowerCase();
        const amountMatch = /^\d+(\.\d+)?$/.test(digits) && String(Math.abs(t.amount)).startsWith(digits);
        if (!text.includes(q) && !amountMatch) return false;
      }
      if (filter === 'in') return t.amount > 0;
      if (filter === 'out') return t.amount < 0;
      if (filter === 'pending') return t.status === 'pending';
      if (filter === 'card' || filter === 'transfer' || filter === 'bill') return t.channel === filter;
      return true;
    });
    if (sort === 'oldest') return [...list].reverse();
    if (sort === 'largest') return [...list].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    return list;
  }, [inPeriod, query, filter, sort]);

  // Group by day (not when sorted by size: then it's one list).
  const groups = useMemo(() => {
    if (sort === 'largest') return [{ label: 'Largest first', rows: shown, total: null as number | null }];
    const out: { label: string; rows: Txn[]; total: number | null }[] = [];
    for (const t of shown) {
      const label = dayLabel(t.date, now);
      const last = out[out.length - 1];
      if (last && last.label === label) {
        last.rows.push(t);
        last.total = (last.total ?? 0) + t.amount;
      } else out.push({ label, rows: [t], total: t.amount });
    }
    return out;
  }, [shown, sort, now]);

  const open = all.find(t => t.key === openKey) ?? null;
  // Desktop always shows a transaction beside the list: the chosen one, or the first.
  const panel = desktop ? (open && shown.some(t => t.key === open.key) ? open : (shown[0] ?? null)) : null;
  const selectedKey = desktop ? panel?.key : undefined;
  const filtered = query !== '' || filter !== 'all' || period !== 'all';
  const range = periodRange(period, now);
  const periodLabel = range ? `${shortDate(range[0])} – ${shortDate(range[1])}` : 'All time';

  const exportCsv = () => {
    if (shown.length === 0) return show('Nothing to export');
    downloadFile(`bankist-transactions-${period}.csv`, transactionsCsv(shown), 'text/csv');
    show(`Exported ${shown.length} ${shown.length === 1 ? 'transaction' : 'transactions'}`);
  };

  const detailsProps = (t: Txn) => ({
    txn: t,
    onChangeCategory: (c: Txn['category']) => {
      saveCategoryOverride(currentAccount.username, t.key, c);
      show('Category updated');
    },
    onCopied: (ok: boolean) => show(ok ? 'Reference copied' : "Couldn't copy the reference"),
    onReport: () => onNavigate('support'),
  });

  let row = 0;
  return (
    <div className="min-h-screen bg-canvas pb-32 font-sans text-ink lg:pb-12 lg:pl-64">
      <AppHeader
        ownerName={currentAccount.owner}
        title="Transactions"
        onBell={() => show('You have no new notifications')}
        onNavigate={onNavigate}
        searchPlaceholder="Search all transactions…"
      />

      <main className="mx-auto max-w-[28rem] px-4 pt-4 lg:max-w-[76rem] lg:px-8 lg:pt-8">
        {/* Title, date range and export */}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="sr-only font-heading text-headline-lg text-ink lg:not-sr-only lg:mr-2">Transactions</h1>
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={menu === 'period'}
              onClick={() => setMenu(m => (m === 'period' ? null : 'period'))}
              className={`flex min-h-[44px] items-center gap-2 rounded-full border bg-card px-4 text-label-lg outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
                period !== 'all' ? 'border-teal text-teal' : 'border-line text-ink hover:bg-surface-container-low'
              }`}
            >
              <CalendarDays size={18} strokeWidth={STROKE} />
              {periodLabel}
              <ChevronDown size={16} strokeWidth={STROKE} className={`transition-transform ${menu === 'period' ? 'rotate-180' : ''}`} />
            </button>
            {menu === 'period' && (
              <Menu
                items={periods}
                value={period}
                onPick={p => {
                  setPeriod(p);
                  setMenu(null);
                }}
                onClose={() => setMenu(null)}
                align="left"
              />
            )}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="ml-auto flex min-h-[44px] items-center gap-2 rounded-full border border-teal bg-card px-4 text-label-lg text-teal outline-none transition hover:bg-secondary-container/30 focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Download size={18} strokeWidth={STROKE} />
            Export CSV
          </button>
        </div>

        {/* Money in / out / net for the date range */}
        <div className="mt-4 grid grid-cols-3 gap-2 lg:mt-6 lg:gap-4">
          <SummaryTile label="Money in" value={`+${formatNaira(totals.moneyIn)}`} tone="in" />
          <SummaryTile label="Money out" value={`-${formatNaira(totals.moneyOut)}`} tone="ink" />
          <SummaryTile
            label="Net cash flow"
            value={`${totals.net >= 0 ? '+' : '-'}${formatNaira(Math.abs(totals.net))}`}
            tone={totals.net >= 0 ? 'in' : 'out'}
          />
        </div>

        {/* Search, sort and filters */}
        <div className="mt-4 lg:mt-6 lg:rounded-2xl lg:border lg:border-line lg:bg-card lg:p-5">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search transactions</span>
              <Search size={20} strokeWidth={STROKE} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search merchants, references or amounts…"
                className="min-h-[48px] w-full rounded-lg border border-line bg-card pl-11 pr-10 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:ring-2 focus:ring-teal/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-surface-container"
                >
                  <X size={18} strokeWidth={STROKE} />
                </button>
              )}
            </label>
            <div className="relative">
              <button
                type="button"
                aria-label="Sort"
                aria-haspopup="menu"
                aria-expanded={menu === 'sort'}
                onClick={() => setMenu(m => (m === 'sort' ? null : 'sort'))}
                className={`flex h-12 w-12 items-center justify-center rounded-lg border bg-card outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
                  sort !== 'newest' ? 'border-teal text-teal' : 'border-line text-ink hover:bg-surface-container-low'
                }`}
              >
                <ArrowDownUp size={20} strokeWidth={STROKE} />
              </button>
              {menu === 'sort' && (
                <Menu
                  items={sorts}
                  value={sort}
                  onPick={s => {
                    setSort(s);
                    setMenu(null);
                  }}
                  onClose={() => setMenu(null)}
                  align="right"
                />
              )}
            </div>
          </div>

          <div className="hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter">
            {filters.map(f => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-[40px] shrink-0 rounded-full border px-4 text-body-md outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-teal ${
                    active ? 'border-petrol bg-petrol text-white' : 'border-line bg-card text-ink hover:border-teal/50'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6">
          {/* List */}
          <div>
            {shown.length === 0 ? (
              <div className="tw-enter mt-8 rounded-2xl border border-line bg-card p-8 text-center lg:mt-0">
                <SearchX size={28} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
                <p className="text-label-lg text-ink">{filtered ? 'No matching transactions' : 'No transactions yet'}</p>
                <p className="text-body-sm text-ink-muted">
                  {filtered ? 'Try another search, filter or date range.' : 'Money you send and receive will show up here.'}
                </p>
                {filtered && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setFilter('all');
                      setPeriod('all');
                    }}
                    className="mt-3 min-h-[44px] rounded-full px-4 text-label-lg text-teal hover:underline"
                  >
                    Clear search and filters
                  </button>
                )}
              </div>
            ) : (
              groups.map((group, gi) => (
                <section key={group.label} className={gi === 0 ? 'mt-6 lg:mt-0' : 'mt-6'}>
                  <div className="mb-2 flex items-center justify-between px-1">
                    <h2 className="font-heading text-headline-sm text-ink">{group.label}</h2>
                    {group.total !== null && (
                      <span className={`text-label-lg tabular-nums ${group.total >= 0 ? 'text-money-in' : 'text-ink-muted'}`}>
                        {formatNairaSigned(group.total)}
                      </span>
                    )}
                  </div>
                  <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                    {group.rows.map(t => {
                      const delay = Math.min(row++, 10) * 40;
                      return (
                        <li key={t.key} className="tw-enter" style={{ animationDelay: `${delay}ms` }}>
                          <TxnRow t={t} selected={selectedKey === t.key} onOpen={() => setOpenKey(t.key)} />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>

          {/* Desktop: details beside the list */}
          {desktop && (
            <aside aria-label="Transaction details" className="sticky top-24 hidden rounded-2xl border border-line bg-card p-6 lg:block">
              {panel ? (
                <div key={panel.key} className="tw-enter">
                  <TransactionDetails {...detailsProps(panel)} />
                </div>
              ) : (
                <div className="flex flex-col items-center py-10 text-center text-ink-muted">
                  <MousePointerClick size={28} strokeWidth={STROKE} />
                  <p className="mt-2 text-body-md">Pick a transaction to see its details.</p>
                </div>
              )}
            </aside>
          )}
        </div>
      </main>

      <AppNav active="transactions" ownerName={currentAccount.owner} timer={timer} onNavigate={onNavigate} />

      {/* Phones: details in a bottom sheet */}
      {!desktop && open && <TransactionSheet {...detailsProps(open)} onClose={() => setOpenKey(null)} />}

      <Toast toast={toast} onClose={clear} />
    </div>
  );
}

function TxnRow({ t, selected, onOpen }: { t: Txn; selected: boolean; onOpen: () => void }) {
  const Icon = categoryIcons[t.category];
  const isPerson = t.merchant.startsWith('Transfer from ');
  const initials = isPerson
    ? t.merchant
        .replace('Transfer from ', '')
        .split(' ')
        .map(s => s[0])
        .slice(0, 2)
        .join('')
    : '';
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={selected ? 'true' : undefined}
      className={`flex w-full items-center gap-3 border-l-4 p-4 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low ${
        selected ? 'border-l-petrol bg-surface-container-low' : 'border-l-transparent'
      }`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
          isPerson
            ? 'bg-secondary-fixed text-label-lg text-on-secondary-fixed'
            : t.status === 'pending'
              ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
              : t.category === 'income'
                ? 'bg-secondary-fixed text-on-secondary-fixed'
                : 'bg-surface-container text-ink'
        }`}
      >
        {isPerson ? initials : <Icon size={22} strokeWidth={STROKE} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-label-lg text-ink">{t.merchant}</span>
          {t.status === 'pending' && (
            <span className="shrink-0 rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm text-on-tertiary-fixed-variant">Pending</span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-body-sm text-ink-muted">
          {t.note} · {time(t.date)}
          {t.channel && t.status !== 'pending' && <> · {channelLabels[t.channel]}</>}
        </span>
      </span>
      <span className={`shrink-0 text-label-lg tabular-nums ${t.amount > 0 ? 'text-money-in' : 'text-money-out'}`}>{amount2(t.amount)}</span>
    </button>
  );
}

function SummaryTile({ label, value, tone }: { label: string; value: string; tone: 'in' | 'out' | 'ink' }) {
  return (
    <div className="tw-enter min-w-0 rounded-2xl border border-line bg-card p-3 lg:p-5">
      <p className="text-label-sm text-ink-muted lg:text-body-md">{label}</p>
      <p
        className={`mt-1 truncate font-heading text-label-lg tabular-nums lg:text-headline-md ${
          tone === 'in' ? 'text-money-in' : tone === 'out' ? 'text-money-out' : 'text-ink'
        }`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

function Menu<T extends string>({
  items,
  value,
  onPick,
  onClose,
  align,
}: {
  items: { id: T; label: string }[];
  value: T;
  onPick: (v: T) => void;
  onClose: () => void;
  align: 'left' | 'right';
}) {
  return (
    <>
      <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 cursor-default" onClick={onClose} />
      <ul
        role="menu"
        className={`tw-enter absolute top-14 z-40 w-52 overflow-hidden rounded-2xl border border-line bg-card py-1 shadow-lg ${
          align === 'right' ? 'right-0' : 'left-0'
        }`}
      >
        {items.map(item => (
          <li key={item.id}>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={value === item.id}
              onClick={() => onPick(item.id)}
              className="flex min-h-[44px] w-full items-center justify-between px-4 text-left text-body-md text-ink hover:bg-surface-container-low"
            >
              {item.label}
              {value === item.id && <Check size={18} strokeWidth={STROKE} className="text-teal" />}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
