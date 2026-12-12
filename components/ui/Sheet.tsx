'use client';

import { useEffect } from 'react';

/** Bottom sheet frame: scrim, rounded top, handle, Esc to close. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" aria-label="Close" onClick={onClose} className="tw-scrim absolute inset-0 bg-ink/40" />
      <div className="tw-sheet relative max-h-[92vh] w-full max-w-[28rem] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h2 className="mb-4 font-heading text-headline-sm text-ink">{label}</h2>
        {children}
      </div>
    </div>
  );
}
