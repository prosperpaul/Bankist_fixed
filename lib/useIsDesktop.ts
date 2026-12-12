'use client';

import { useSyncExternalStore } from 'react';

// True on screens at least 1024px wide (Tailwind's `lg`), where screens use
// the sidebar layout. Most layout changes are plain CSS (`lg:` classes); this
// is for the few places where the two layouts work differently, e.g. a
// transaction opens in a side panel on desktop but a bottom sheet on phones.

const QUERY = '(min-width: 1024px)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

export function useIsDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false, // server render: phone layout first
  );
}
