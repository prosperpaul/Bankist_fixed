'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Delete, Loader2 } from 'lucide-react';

const STROKE = 1.75;
const LENGTH = 6;
const RESEND_SECONDS = 30;

function newCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * "Verify it's you": a 6-digit code step before something sensitive,
 * such as showing a card's full number.
 *
 * Demo app: no text message is sent. The code is shown on screen instead.
 */
export default function VerifyCodeScreen({
  sentTo,
  onBack,
  onVerified,
}: {
  /** Shown as "We sent it to ••••{sentTo}." */
  sentTo: string;
  onBack: () => void;
  onVerified: () => void;
}) {
  const [code, setCode] = useState(newCode);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [checking, setChecking] = useState(false);
  const [resendAt, setResendAt] = useState(() => Date.now() + RESEND_SECONDS * 1000);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const waitSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000));

  const verify = useCallback(
    (value: string) => {
      if (value.length !== LENGTH || checking) return;
      setChecking(true);
      // Short pause so it feels like a real check.
      setTimeout(() => {
        setChecking(false);
        if (value === code) {
          onVerified();
        } else {
          setEntry('');
          setError("That code isn't right. Check it and try again.");
          setShakeKey(k => k + 1);
        }
      }, 500);
    },
    [checking, code, onVerified],
  );

  const press = useCallback(
    (d: string) => {
      if (checking || entry.length >= LENGTH) return;
      const next = entry + d;
      setEntry(next);
      setError('');
      if (next.length === LENGTH) verify(next);
    },
    [checking, entry, verify],
  );

  const backspace = useCallback(() => {
    if (checking) return;
    setEntry(e => e.slice(0, -1));
  }, [checking]);

  // Typing and pasting from a real keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Enter') verify(entry);
      else if (e.key === 'Escape') onBack();
    };
    const onPaste = (e: ClipboardEvent) => {
      const digits = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, LENGTH);
      if (!digits) return;
      e.preventDefault();
      setEntry(digits);
      setError('');
      if (digits.length === LENGTH) verify(digits);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onPaste);
    };
  }, [press, backspace, verify, entry, onBack]);

  const resend = () => {
    setCode(newCode());
    setEntry('');
    setError('');
    setResendAt(Date.now() + RESEND_SECONDS * 1000);
  };

  return (
    <div className="tw-slide-in flex min-h-screen flex-col bg-canvas font-sans text-ink">
      <div className="mx-auto flex w-full max-w-[28rem] flex-1 flex-col px-4 pb-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="-ml-2 mt-3 flex h-11 w-11 items-center justify-center rounded-full outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
        >
          <ArrowLeft size={24} strokeWidth={STROKE} />
        </button>

        <h1 className="mt-6 font-heading text-headline-lg text-ink">Enter your 6-digit code</h1>
        <p className="mt-2 text-body-lg text-ink-muted">We sent it to •••• {sentTo}.</p>

        {/* Code boxes */}
        <div key={shakeKey} className={`mt-8 grid grid-cols-6 gap-2 ${shakeKey ? 'tw-shake' : ''}`} aria-hidden="true">
          {Array.from({ length: LENGTH }, (_, i) => {
            const filled = i < entry.length;
            const current = i === entry.length && !checking;
            return (
              <span
                key={i}
                className={`flex aspect-[0.92] items-center justify-center rounded-lg border bg-card font-heading text-headline-md tabular-nums transition-colors ${
                  error ? 'border-danger' : current ? 'border-2 border-teal' : 'border-line'
                }`}
              >
                {filled ? <span className="tw-dot">{entry[i]}</span> : current ? <span className="h-6 w-0.5 animate-pulse bg-teal" /> : null}
              </span>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {entry.length} of {LENGTH} digits entered
        </p>

        {error && (
          <p role="alert" className="mt-3 flex items-center gap-1.5 text-body-md text-danger">
            <AlertCircle size={18} strokeWidth={STROKE} />
            {error}
          </p>
        )}

        <div className="mt-6">
          {waitSeconds > 0 ? (
            <p className="text-label-lg text-ink-muted">
              Resend code in <span className="tabular-nums">0:{String(waitSeconds).padStart(2, '0')}</span>
            </p>
          ) : (
            <button type="button" onClick={resend} className="min-h-[44px] text-label-lg text-teal hover:underline">
              Resend code
            </button>
          )}
        </div>

        <p className="mt-4 rounded-lg border border-line bg-card px-3 py-2 text-body-sm text-ink-muted">
          Demo app, so no text message is sent. Your code is{' '}
          <span className="font-heading text-label-lg tracking-widest text-ink">{code}</span>
        </p>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => verify(entry)}
          disabled={entry.length !== LENGTH || checking}
          className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-petrol text-label-lg text-white outline-none transition active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:bg-surface-container-high disabled:text-ink-muted"
        >
          {checking && <Loader2 size={20} strokeWidth={STROKE} className="animate-spin" />}
          {checking ? 'Checking…' : 'Verify'}
        </button>

        <div className="mt-4 grid grid-cols-3 gap-y-1">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <Key key={d} label={d} onPress={() => press(d)} />
          ))}
          <span />
          <Key label="0" onPress={() => press('0')} />
          <button
            type="button"
            aria-label="Delete last digit"
            onClick={backspace}
            className="flex h-16 items-center justify-center rounded-2xl outline-none transition hover:bg-surface-container active:scale-95 focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Delete size={26} strokeWidth={STROKE} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Key({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="flex h-16 items-center justify-center rounded-2xl font-heading text-headline-md text-ink outline-none transition duration-100 hover:bg-surface-container active:scale-95 active:bg-secondary-container/50 focus-visible:ring-2 focus-visible:ring-teal"
    >
      {label}
    </button>
  );
}
