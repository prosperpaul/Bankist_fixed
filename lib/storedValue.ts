'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

// A setting remembered in this browser (localStorage), readable from any
// screen. useSyncExternalStore keeps every screen that shows it in step.

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}

/**
 * `[value, setValue]` for a JSON value stored under `key`. Before the browser
 * has it (server render, first visit) the value is `fallback`.
 */
export function useStoredValue<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  const value = useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // `fallback` is usually a fresh literal each render; only `raw` matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const setValue = useCallback(
    (next: T) => {
      localStorage.setItem(key, JSON.stringify(next));
      listeners.forEach(cb => cb());
    },
    [key],
  );
  return [value, setValue] as const;
}
