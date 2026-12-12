'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { TransactionCategory } from './types';

// Category changes the user makes on a transaction ("this Jumia order was
// actually a gift"), remembered in this browser per user. Transactions and
// Insights both read them, so a change shows up on both screens.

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

export function saveCategoryOverride(username: string, key: number, category: TransactionCategory) {
  const all = JSON.parse(localStorage.getItem(keyFor(username)) ?? '{}');
  all[key] = category;
  localStorage.setItem(keyFor(username), JSON.stringify(all));
  listeners.forEach(cb => cb());
}

/** The user's category changes, keyed by transaction key. */
export function useCategoryOverrides(username: string): Record<string, TransactionCategory> {
  // useSyncExternalStore re-renders when localStorage changes, without
  // copying it into state from an effect.
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(keyFor(username)) ?? '{}',
    () => '{}',
  );
  return useMemo(() => JSON.parse(raw), [raw]);
}
