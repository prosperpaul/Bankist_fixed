'use client';

import { useState } from 'react';

// Shared form pieces for full-page flows (Create account, Forgot passcode),
// so they look the same by construction rather than by copy-paste.

export const inputClass =
  'min-h-[52px] w-full rounded-lg border bg-card px-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-teal focus:ring-2 focus:ring-teal/20';

/** The screen's one key action: saffron, full width. */
export const primaryButton =
  'flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-saffron text-label-lg text-ink outline-none transition hover:bg-saffron-deep active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:opacity-50 disabled:active:scale-100';

export function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-heading text-headline-lg text-ink">{title}</h1>
      <p className="mt-2 text-body-lg text-ink-muted">{text}</p>
    </div>
  );
}

/** Label, field and a message that shows once the field has been left. */
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string | null;
  hint?: string;
  children: (props: { 'aria-invalid': boolean; className: string }) => React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-label-md text-ink">{label}</span>
      {children({ 'aria-invalid': !!error, className: `${inputClass} ${error ? 'border-danger' : 'border-line'}` })}
      <span className={`mt-1 block min-h-5 text-body-sm ${error ? 'text-danger' : 'text-ink-muted'}`}>{error ?? hint ?? ''}</span>
    </label>
  );
}

/** Fields show their errors after the user leaves them (or tries to continue). */
export function useTouched() {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [all, setAll] = useState(false);
  return {
    seen: (k: string) => all || !!touched[k],
    touch: (k: string) => () => setTouched(t => ({ ...t, [k]: true })),
    touchAll: () => setAll(true),
  };
}

/** "0803 123 4567" or "803…" -> the 10 digits after +234. */
export const phoneDigits = (typed: string) => typed.replace(/\D/g, '').replace(/^0/, '').slice(0, 10);
/** 8031234567 -> "803 123 4567". */
export const prettyPhone = (p: string) => p.replace(/^(\d{3})(\d{3})(\d{0,4}).*/, '$1 $2 $3').trim();

/** Nigerian mobile number with a fixed +234 prefix. `value` is the 10 digits. */
export function PhoneField({
  value,
  onChange,
  error,
  onBlur,
  autoFocus = false,
}: {
  value: string;
  onChange: (digits: string) => void;
  error?: string | null;
  onBlur?: () => void;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-label-md text-ink">Mobile number</span>
      <span
        className={`flex min-h-[52px] items-center rounded-lg border bg-card focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/20 ${
          error ? 'border-danger' : 'border-line'
        }`}
      >
        <span className="shrink-0 whitespace-nowrap border-r border-line px-4 text-body-lg tabular-nums text-ink-muted">+234</span>
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          autoFocus={autoFocus}
          value={prettyPhone(value)}
          onChange={e => onChange(phoneDigits(e.target.value))}
          onBlur={onBlur}
          placeholder="803 123 4567"
          aria-invalid={!!error}
          className="min-h-[50px] w-full bg-transparent px-4 text-body-lg tabular-nums text-ink outline-none"
        />
      </span>
      <span className={`mt-1 block min-h-5 text-body-sm ${error ? 'text-danger' : 'text-ink-muted'}`}>{error ?? ''}</span>
    </label>
  );
}
