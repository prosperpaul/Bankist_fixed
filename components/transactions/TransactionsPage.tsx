'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { ArrowDownUp, Check, Search, SearchX, X } from 'lucide-react';

import type { Account, TransactionCategory, TransactionChannel } from '@/lib/types';
import { getTransactionMeta } from '@/lib/data';
import { formatNaira, formatNairaSigned } from '@/lib/format';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import { categoryIcons, channelLabels } from '@/components/ui/categories';
import TransactionSheet, { type Txn } from './TransactionSheet';

const STROKE = 1.75;
const DAY = 24 * 60 * 60 * 1000;

type Filter = 'all' | 'in' | 'out' | 'pending' | TransactionChannel;
type Sort = 'newest' | 'oldest' | 'largest';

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

// ---- Category changes, remembered in this browser per user ----
const listeners = new Set<() => void>();
const keyFor = (username: string) => `bankist:categories:${username}`;
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
function saveOverride(username: string, key: number, category: TransactionCategory) {
  const all = JSON.parse(localStorage.getItem(keyFor(username)) ?? '{}');
  all[key] = category;
  localStorage.setItem(keyFor(username), JSON.stringify(all));
  listeners.forEach(cb => cb());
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

export default function TransactionsPage({
  currentAccount,
  timer = 300,
  onNavigate,
  initialKey,
}: {
  currentAccount: Account;
  timer?: number;
  onNavigate: (target: NavTarget) => void;
  /** Open the details of this transaction straight away. */
  initialKey?: number;
}) {
  const { toast, show, clear } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [openKey, setOpenKey] = useState<number | null>(initialKey ?? null);
  const [now] = useState(() => new Date());

  const overridesRaw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(keyFor(currentAccount.username)) ?? '{}',
    () => '{}',
  );

  const all: Txn[] = useMemo(() => {
    const overrides: Record<string, TransactionCategory> = JSON.parse(overridesRaw);
    const list = currentAccount.transactions;
    return list
      .map((amount, i) => {
        const meta = getTransactionMeta(amount, list.length - 1 - i);
        return { ...meta, amount, key: i, category: overrides[i] ?? meta.category };
      })
      .reverse();
  }, [currentAccount.transactions, overridesRaw]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(t => {
      if (q && !`${t.merchant} ${t.note ?? ''}`.toLowerCase().includes(q)) return false;
      if (filter === 'in') return t.amount > 0;
      if (filter === 'out') return t.amount < 0;
      if (filter === 'pending') return t.status === 'pending';
      if (filter === 'card' || filter === 'transfer' || filter === 'bill') return t.channel === filter;
      return true;
    });
    if (sort === 'oldest') return [...list].reverse();
    if (sort === 'largest') return [...list].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    return list;
  }, [all, query, filter, sort]);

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
  const filtered = query !== '' || filter !== 'all';

  let row = 0;
  return (
    <div className="min-h-screen bg-canvas pb-32 font-sans text-ink">
      <AppHeader ownerName={currentAccount.owner} onBell={() => show('You have no new notifications')} wide />

      <main className="mx-auto max-w-[28rem] px-4 pt-4 lg:max-w-[48rem]">
        <h1 className="sr-only">Transactions</h1>

        {/* Search + sort */}
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search transactions</span>
            <Search size={20} strokeWidth={STROKE} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search transactions, merchants…"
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
              aria-expanded={sortOpen}
              onClick={() => setSortOpen(o => !o)}
              className={`flex h-12 w-12 items-center justify-center rounded-lg border bg-card outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
                sort !== 'newest' ? 'border-teal text-teal' : 'border-line text-ink hover:bg-surface-container-low'
              }`}
            >
              <ArrowDownUp size={20} strokeWidth={STROKE} />
            </button>
            {sortOpen && (
              <>
                <button type="button" aria-label="Close sort menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setSortOpen(false)} />
                <ul role="menu" className="tw-enter absolute right-0 top-14 z-40 w-48 overflow-hidden rounded-2xl border border-line bg-card py-1 shadow-lg">
                  {sorts.map(s => (
                    <li key={s.id}>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={sort === s.id}
                        onClick={() => {
                          setSort(s.id);
                          setSortOpen(false);
                        }}
                        className="flex min-h-[44px] w-full items-center justify-between px-4 text-left text-body-md text-ink hover:bg-surface-container-low"
                      >
                        {s.label}
                        {sort === s.id && <Check size={18} strokeWidth={STROKE} className="text-teal" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Filter chips */}
        <div className="hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Filter">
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

        {/* List */}
        {groups.length === 0 || shown.length === 0 ? (
          <div className="tw-enter mt-8 rounded-2xl border border-line bg-card p-8 text-center">
            <SearchX size={28} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
            <p className="text-label-lg text-ink">{filtered ? 'No matching transactions' : 'No transactions yet'}</p>
            <p className="text-body-sm text-ink-muted">
              {filtered ? 'Try another search or filter.' : 'Money you send and receive will show up here.'}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="mt-3 min-h-[44px] rounded-full px-4 text-label-lg text-teal hover:underline"
              >
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          groups.map(group => (
            <section key={group.label} className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-heading text-headline-sm text-ink">{group.label}</h2>
                {group.total !== null && (
                  <span className={`font-heading text-headline-sm tabular-nums ${group.total >= 0 ? 'text-money-in' : 'text-ink'}`}>
                    {formatNairaSigned(group.total)}
                  </span>
                )}
              </div>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                {group.rows.map(t => {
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
                  const delay = Math.min(row++, 10) * 40;
                  return (
                    <li key={t.key} className="tw-enter" style={{ animationDelay: `${delay}ms` }}>
                      <button
                        type="button"
                        onClick={() => setOpenKey(t.key)}
                        className="flex w-full items-center gap-3 p-4 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low"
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
                          <span className="block truncate text-label-lg text-ink">{t.merchant}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-ink-muted">
                            <span className="truncate">
                              {t.note} · {time(t.date)}
                            </span>
                            {t.status === 'pending' ? (
                              <span className="rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm text-on-tertiary-fixed-variant">Pending</span>
                            ) : (
                              t.channel && (
                                <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm text-ink-muted">
                                  {channelLabels[t.channel]}
                                </span>
                              )
                            )}
                          </span>
                        </span>
                        <span className={`shrink-0 text-label-lg tabular-nums ${t.amount > 0 ? 'text-money-in' : 'text-money-out'}`}>
                          {amount2(t.amount)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>

      <AppNav active="home" timer={timer} onNavigate={onNavigate} />

      {open && (
        <TransactionSheet
          txn={open}
          onClose={() => setOpenKey(null)}
          onChangeCategory={c => {
            saveOverride(currentAccount.username, open.key, c);
            show('Category updated');
          }}
          onCopied={ok => show(ok ? 'Reference copied' : "Couldn't copy the reference")}
          onReport={() => onNavigate('support')}
        />
      )}

      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
