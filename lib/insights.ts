import type { Account, TransactionCategory } from './types';
import { contacts, getActivity } from './data';

/** One payment out of the account, as Insights sees it (amount is positive). */
export type Spend = {
  amount: number;
  category: TransactionCategory;
  merchant: string;
  date: Date;
};

export type Range = 'month' | '3m' | '6m' | '1y';

export const ranges: { id: Range; label: string; months: number }[] = [
  { id: 'month', label: 'This month', months: 1 },
  { id: '3m', label: '3 months', months: 3 },
  { id: '6m', label: '6 months', months: 6 },
  { id: '1y', label: '1 year', months: 12 },
];

const DAY = 24 * 60 * 60 * 1000;
const HISTORY_DAYS = 760; // enough for "1 year" plus the year before it

// ---- Sample history ----
// The demo accounts only hold about a week of transactions, which is too
// little for "3 months" or "1 year". Days before the account's oldest real
// transaction are filled with sample spending. Each day is generated from its
// calendar date, so 3 Nov always shows the same purchases, whatever today is.

function hash(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Small seeded random generator (mulberry32): same seed, same numbers. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const food = ['Chicken Republic', 'Art Cafe Victoria Island', 'Kilimanjaro', 'The Place', 'Cold Stone Creamery'];
const shops = ['Shoprite', 'Jumia', 'Spar', 'Konga', 'Ebeano Supermarket'];
const rides = ['Bolt', 'Uber', 'inDrive'];

function sampleDay(day: Date, seed: number): Spend[] {
  const epochDay = Math.floor(day.getTime() / DAY);
  const rand = seeded(seed ^ Math.imul(epochDay, 2654435761));
  // Some months run hotter than others; December is the busiest.
  const monthRand = seeded(seed ^ (day.getFullYear() * 12 + day.getMonth()));
  const factor = (0.82 + monthRand() * 0.36) * (day.getMonth() === 11 ? 1.25 : 1);
  const between = (lo: number, hi: number, step = 50) =>
    Math.round(((lo + rand() * (hi - lo)) * factor) / step) * step;
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

  const out: Spend[] = [];
  const add = (amount: number, category: TransactionCategory, merchant: string) =>
    out.push({ amount, category, merchant, date: new Date(day.getTime() + (9 + out.length * 3) * 60 * 60 * 1000) });

  if (rand() < 0.7) add(between(2500, 12000), 'food', pick(food));
  if (rand() < 0.15) add(between(2500, 9000), 'food', pick(food));
  if (rand() < 0.55) add(between(2500, 9000), 'transport', pick(rides));
  if (rand() < 0.17) add(between(8000, 48000), 'shopping', pick(shops));
  if (rand() < 0.1) add(between(10000, 60000, 1000), 'transfer', `Transfer to ${pick(contacts).name}`);
  if (rand() < 0.06) add(between(4000, 9000), 'entertainment', 'Filmhouse Cinemas');
  if (rand() < 0.12) add(between(1000, 5000, 500), 'bills', 'MTN airtime');

  const date = day.getDate();
  if (date === 5) add(21000, 'bills', 'DSTV');
  if (date === 12 || date === 26) add(15000, 'bills', 'Ikeja Electric');
  if (date === 18) add(4400, 'entertainment', 'Netflix');
  return out;
}

/**
 * Every payment out of the account, newest first: the account's real
 * activity (with the user's category changes applied), then sample history.
 */
export function getSpending(
  account: Account,
  overrides: Record<string, TransactionCategory>,
  now: Date,
): Spend[] {
  const real: Spend[] = getActivity(account)
    .filter(t => t.amount < 0)
    .map(t => ({
      amount: -t.amount,
      category: overrides[t.key] ?? t.category,
      merchant: t.merchant,
      date: t.date,
    }));

  const seed = hash(account.username);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const history: Spend[] = [];
  // Real transactions cover today and the days before it, one per day.
  for (let ago = account.transactions.length; ago < HISTORY_DAYS; ago++) {
    const day = new Date(startOfToday);
    day.setDate(day.getDate() - ago);
    history.push(...sampleDay(day, seed));
  }
  return [...real, ...history];
}

// ---- Summaries ----

export type Bucket = {
  /** Short axis label: "Week 2", "Jul". */
  label: string;
  /** Longer label for the readout: "8–14 Dec", "July 2026". */
  detail: string;
  start: Date;
  end: Date;
  total: number;
  /** The bucket today falls in (still adding up). */
  current: boolean;
  /** Entirely in the future: nothing to show yet. */
  future: boolean;
};

export type CategoryTotal = {
  category: TransactionCategory;
  total: number;
  share: number;
  count: number;
  merchants: { name: string; total: number; count: number }[];
};

export type Summary = {
  start: Date;
  total: number;
  previousTotal: number;
  buckets: Bucket[];
  categories: CategoryTotal[];
};

const sumBetween = (spends: Spend[], from: Date, to: Date) =>
  spends.reduce((s, x) => (x.date >= from && x.date <= to ? s + x.amount : s), 0);

/** Same moment `n` months earlier, kept inside the shorter month (31 Mar -> 28 Feb). */
function monthsBefore(date: Date, n: number) {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() - n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
}

const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function summarize(spends: Spend[], range: Range, now: Date): Summary {
  const months = ranges.find(r => r.id === range)!.months;
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  const buckets: Bucket[] = [];
  if (range === 'month') {
    // Week 1 = 1st to 7th, ..., Week 4 = 22nd to the end of the month.
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    [1, 8, 15, 22].forEach((first, i) => {
      const from = new Date(now.getFullYear(), now.getMonth(), first);
      const to = endOfDay(new Date(now.getFullYear(), now.getMonth(), i === 3 ? lastDay : first + 6));
      buckets.push({
        label: `Week ${i + 1}`,
        detail: `${from.getDate()}–${shortDate(to)}`,
        start: from,
        end: to,
        total: sumBetween(spends, from, to),
        current: now >= from && now <= to,
        future: from > now,
      });
    });
  } else {
    for (let i = 0; i < months; i++) {
      const from = new Date(start.getFullYear(), start.getMonth() + i, 1);
      const to = new Date(from.getFullYear(), from.getMonth() + 1, 0, 23, 59, 59, 999);
      buckets.push({
        label: from.toLocaleDateString('en-GB', { month: 'short' }),
        detail: from.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
        start: from,
        end: to,
        total: sumBetween(spends, from, to),
        current: now >= from && now <= to,
        future: false,
      });
    }
  }

  // Compare with the same stretch one period earlier: this month so far vs
  // last month up to the same date; 3 months vs the 3 months before them.
  const total = sumBetween(spends, start, now);
  const previousTotal = sumBetween(spends, monthsBefore(start, months), monthsBefore(now, months));

  const byCategory = new Map<TransactionCategory, { total: number; count: number; merchants: Map<string, { total: number; count: number }> }>();
  for (const s of spends) {
    if (s.date < start || s.date > now) continue;
    const c = byCategory.get(s.category) ?? { total: 0, count: 0, merchants: new Map() };
    c.total += s.amount;
    c.count += 1;
    const m = c.merchants.get(s.merchant) ?? { total: 0, count: 0 };
    m.total += s.amount;
    m.count += 1;
    c.merchants.set(s.merchant, m);
    byCategory.set(s.category, c);
  }
  const categories = [...byCategory.entries()]
    .map(([category, c]) => ({
      category,
      total: c.total,
      count: c.count,
      share: total > 0 ? c.total / total : 0,
      merchants: [...c.merchants.entries()]
        .map(([name, m]) => ({ name, ...m }))
        .sort((a, b) => b.total - a.total),
    }))
    .sort((a, b) => b.total - a.total);

  return { start, total, previousTotal, buckets, categories };
}

/** This month's budget position. */
export function budgetStatus(spends: Spend[], budget: number, now: Date) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const spent = sumBetween(spends, start, now);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const day = now.getDate();
  return {
    spent,
    budget,
    used: budget > 0 ? spent / budget : 0,
    left: budget - spent,
    daysLeft: daysInMonth - day + 1,
    /** How far through the month we are (0–1), for the "today" tick. */
    monthProgress: day / daysInMonth,
    /** Spending at this pace until the end of the month. */
    projected: Math.round((spent / day) * daysInMonth),
  };
}
