'use client';

import { useEffect } from 'react';
import { AlertCircle, Delete, Loader2 } from 'lucide-react';

const STROKE = 1.75;

/**
 * Four dots and a number pad. Also takes the keyboard's digits and Backspace.
 * Calls `onComplete` once the fourth digit is in.
 */
export default function PinPad({
  value,
  onChange,
  onComplete,
  error,
  busy = false,
  disabled = false,
  shakeKey = 0,
}: {
  value: string;
  onChange: (next: string) => void;
  onComplete: (pin: string) => void;
  error?: string;
  busy?: boolean;
  disabled?: boolean;
  /** Change this number to shake the dots (after a wrong entry). */
  shakeKey?: number;
}) {
  const blocked = busy || disabled;

  const press = (d: string) => {
    if (blocked || value.length >= 4) return;
    const next = value + d;
    onChange(next);
    // A short pause so the fourth dot is seen filling in.
    if (next.length === 4) setTimeout(() => onComplete(next), 120);
  };
  const remove = () => !blocked && onChange(value.slice(0, -1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') remove();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <div key={shakeKey} className={`flex justify-center gap-4 ${shakeKey ? 'tw-shake' : ''}`} aria-hidden="true">
        {[0, 1, 2, 3].map(i => (
          <span
            key={`${i}-${i < value.length}`}
            className={`h-4 w-4 rounded-full border-[1.5px] ${
              error && value.length === 0 ? 'border-danger bg-danger' : i < value.length ? 'tw-dot border-petrol bg-petrol' : 'border-outline'
            }`}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {value.length} of 4 digits entered
      </p>
      <p role="alert" className={`mt-3 flex min-h-5 items-center justify-center gap-1.5 text-center text-body-md text-danger ${error ? '' : 'invisible'}`}>
        <AlertCircle size={16} strokeWidth={STROKE} className="shrink-0" />
        {error || ' '}
      </p>
      <p className={`flex min-h-6 items-center justify-center gap-2 text-body-md text-ink-muted ${busy ? '' : 'invisible'}`}>
        <Loader2 size={16} strokeWidth={STROKE} className="animate-spin" /> Checking…
      </p>

      <div className="mx-auto mt-2 grid max-w-[18rem] grid-cols-3 gap-x-6 gap-y-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
          <Key key={d} label={d} onPress={() => press(d)} disabled={blocked} />
        ))}
        <span />
        <Key label="0" onPress={() => press('0')} disabled={blocked} />
        <button
          type="button"
          aria-label="Delete last digit"
          onClick={remove}
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
        >
          <Delete size={24} strokeWidth={STROKE} />
        </button>
      </div>
    </div>
  );
}

function Key({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-low font-heading text-headline-sm text-ink outline-none transition hover:bg-surface-container active:scale-90 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-teal"
    >
      {label}
    </button>
  );
}
