'use client';

import { useCallback, useEffect, useState } from 'react';

export type ToastData = { message: string; action?: { label: string; run: () => void } };

/** Holds the current toast and clears it after a few seconds (longer when it has an action). */
export function useToast() {
  const [toast, setToast] = useState<ToastData | null>(null);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.action ? 5000 : 2600);
    return () => clearTimeout(id);
  }, [toast]);
  const show = useCallback((t: ToastData | string) => setToast(typeof t === 'string' ? { message: t } : t), []);
  const clear = useCallback(() => setToast(null), []);
  return { toast, show, clear };
}

/** Dark petrol message that pops up above the bottom bar. */
export function Toast({ toast, onClose }: { toast: ToastData | null; onClose: () => void }) {
  if (!toast) return null;
  return (
    <div
      role="status"
      className="tw-toast fixed bottom-28 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-[26rem] items-center justify-between gap-4 rounded-2xl bg-petrol px-5 py-4 text-white shadow-lg"
    >
      <span className="text-body-lg">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.run();
            onClose();
          }}
          className="min-h-[44px] rounded-full px-2 text-label-lg text-saffron outline-none hover:underline focus-visible:ring-2 focus-visible:ring-saffron"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}
