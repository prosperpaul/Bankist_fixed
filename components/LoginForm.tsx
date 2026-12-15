'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AlertCircle, Check, CheckCircle2, Delete, Fingerprint, Loader2 } from 'lucide-react';

import type { Account } from '@/lib/types';
import { initialAccounts } from '@/lib/data';

interface LoginFormProps {
  onLogin: (account: Account) => void;
  onNotification: (message: string) => void;
  onSignup: () => void;
  onForgotPin: () => void;
  /** Which view to open on. Used by the preview page. */
  initialMode?: 'username' | 'demo';
}

const STROKE = 1.75;
const PIN_LENGTH = 4;
const REMEMBER_KEY = 'bankist:remembered-username';

// Demo profiles shown under "Try a demo account". Only names, usernames and the
// demo passcodes are used here.
const demoProfiles = initialAccounts.map(a => ({
  name: a.owner,
  username: a.username,
  pin: String(a.pin),
  initials: a.owner
    .split(' ')
    .map(s => s[0])
    .filter((_, i, arr) => i === 0 || i === arr.length - 1)
    .join('')
    .toUpperCase(),
}));

// Remembered username lives in the browser only (never the passcode).
const noopSubscribe = () => () => {};
function readRemembered() {
  return localStorage.getItem(REMEMBER_KEY) ?? '';
}

type Status =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'success' }
  | { kind: 'wrong'; attemptsLeft: number | null }
  | { kind: 'locked'; until: number }
  | { kind: 'error'; message: string };

export default function LoginForm({
  onLogin,
  onNotification,
  onSignup,
  onForgotPin,
  initialMode = 'username',
}: LoginFormProps) {
  const remembered = useSyncExternalStore(noopSubscribe, readRemembered, () => '');

  const [mode, setMode] = useState<'username' | 'demo'>(initialMode);
  const [typedUsername, setTypedUsername] = useState<string | null>(null);
  const [demoUsername, setDemoUsername] = useState(demoProfiles[0]?.username ?? '');
  const [pin, setPin] = useState('');
  const [rememberChoice, setRememberChoice] = useState<boolean | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [shakeKey, setShakeKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const usernameRef = useRef<HTMLInputElement>(null);

  // Before the user types, the box shows the remembered username (if any).
  const usernameInput = typedUsername ?? remembered;
  const remember = rememberChoice ?? remembered !== '';
  const username = mode === 'demo' ? demoUsername : usernameInput.trim();
  const busy = status.kind === 'checking' || status.kind === 'success';
  const locked = status.kind === 'locked' && status.until > now;
  const isError = status.kind === 'wrong' || locked || status.kind === 'error';
  const selectedDemo = demoProfiles.find(p => p.username === demoUsername);

  // Tick once a second while locked so the countdown updates.
  useEffect(() => {
    if (status.kind !== 'locked') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [status.kind]);

  const submit = useCallback(
    async (fullPin: string) => {
      if (busy || locked || !username || fullPin.length !== PIN_LENGTH) return;
      setStatus({ kind: 'checking' });

      const succeed = (account: Account) => {
        if (mode === 'username') {
          if (remember) localStorage.setItem(REMEMBER_KEY, username);
          else localStorage.removeItem(REMEMBER_KEY);
        }
        setStatus({ kind: 'success' });
        // Let the check mark show for a moment before moving to Home.
        setTimeout(() => {
          onLogin(account);
          onNotification(`Welcome back, ${account.owner.split(' ')[0]}`);
        }, 450);
      };

      // Demo accounts live in the app, not the database, so they're checked
      // here. Real accounts are always checked by the server.
      const demo = initialAccounts.find(a => a.username === username.toLowerCase());
      if (demo) {
        if (fullPin === String(demo.pin)) return succeed(demo);
        setPin('');
        setShakeKey(k => k + 1);
        setStatus({ kind: 'wrong', attemptsLeft: null });
        return;
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, pin: fullPin }),
        });
        const data = await res.json().catch(() => null);

        if (res.ok && data?.account) return succeed(data.account);

        setPin('');
        setShakeKey(k => k + 1);
        if (res.status === 429) {
          const t = Date.now();
          setNow(t);
          setStatus({ kind: 'locked', until: t + (data?.retryAfter ?? 300) * 1000 });
        } else if (res.status === 401) {
          setStatus({ kind: 'wrong', attemptsLeft: data?.attemptsLeft ?? null });
        } else {
          setStatus({ kind: 'error', message: "We couldn't reach Bankist. Please try again." });
        }
      } catch {
        setPin('');
        setStatus({ kind: 'error', message: 'No connection. Check your internet and try again.' });
      }
    },
    [busy, locked, username, mode, remember, onLogin, onNotification],
  );

  const pressDigit = useCallback(
    (d: string) => {
      if (busy || locked || pin.length >= PIN_LENGTH) return;
      const next = pin + d;
      setPin(next);
      if (pin.length === 0 && status.kind !== 'idle') setStatus({ kind: 'idle' });
      // Sign in as soon as the 4th digit goes in, if we know who it is.
      if (next.length === PIN_LENGTH && username) setTimeout(() => submit(next), 120);
    },
    [busy, locked, pin, status.kind, username, submit],
  );

  const backspace = useCallback(() => {
    if (busy || locked) return;
    setPin(p => p.slice(0, -1));
  }, [busy, locked]);

  // Physical keyboard: digits, Backspace and Enter work anywhere except the username box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target === usernameRef.current) return;
      if (/^\d$/.test(e.key)) pressDigit(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Enter') submit(pin);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pressDigit, backspace, submit, pin]);

  const switchMode = (next: 'username' | 'demo') => {
    setMode(next);
    setPin('');
    setStatus({ kind: 'idle' });
  };

  const lockSeconds = locked ? Math.max(0, Math.ceil((status.until - now) / 1000)) : 0;
  const errorText =
    status.kind === 'wrong'
      ? status.attemptsLeft === null
        ? "That passcode doesn't match."
        : `That passcode doesn't match. ${status.attemptsLeft} ${status.attemptsLeft === 1 ? 'attempt' : 'attempts'} left.`
      : locked
        ? `Too many tries. Try again in ${Math.floor(lockSeconds / 60)}:${String(lockSeconds % 60).padStart(2, '0')}.`
        : status.kind === 'error'
          ? status.message
          : '';

  return (
    <div className="flex min-h-screen flex-col bg-primary-container font-sans text-ink lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <section className="relative flex flex-col px-6 pb-14 pt-6 text-white lg:min-h-screen lg:justify-center lg:px-16 lg:pb-6">
        <span className="font-heading text-headline-sm lg:absolute lg:left-16 lg:top-10">Bankist</span>

        <div className="mx-auto mt-6 w-full max-w-[22rem] lg:mt-0">
          <div className="tw-float relative aspect-[1.6] w-full overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-teal to-petrol p-5 shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
            <span className="card-grain pointer-events-none absolute inset-0" />
            <span className="relative block h-8 w-11 rounded-md border border-white/25 bg-white/10" />
            <span className="absolute right-5 top-5 font-heading text-headline-sm">Bankist</span>
            <span className="absolute bottom-5 left-5 text-body-sm text-white/70">
              Debit
              <span className="block text-body-lg tabular-nums tracking-wider text-white">•••• 4821</span>
            </span>
            <span className="absolute bottom-6 right-6 h-7 w-7 rounded-full bg-saffron" />
          </div>
        </div>

        <div className="mt-10 text-center lg:mt-14">
          <h1 className="font-heading text-display-lg-mobile lg:text-display-lg">Your money, in plain view.</h1>
          <p className="mt-2 text-body-lg text-primary-fixed-dim">Balances, cards and transfers in one place.</p>
        </div>
      </section>

      {/* Sign-in sheet */}
      <section className="tw-sheet relative -mt-6 flex-1 rounded-t-[28px] bg-card px-6 pb-8 pt-6 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-16">
        <div className="mx-auto w-full max-w-[26rem]">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-headline-md text-ink">
              {mode === 'demo' ? 'Try a demo account' : 'Welcome back'}
            </h2>
            {mode === 'demo' ? (
              <button type="button" onClick={() => switchMode('username')} className="text-label-lg text-teal hover:underline">
                Use my username
              </button>
            ) : (
              <button type="button" onClick={onSignup} className="text-label-lg text-teal hover:underline">
                Open an account
              </button>
            )}
          </div>

          {mode === 'username' ? (
            <div className="tw-enter">
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                id="username"
                ref={usernameRef}
                type="text"
                placeholder="Username"
                value={usernameInput}
                onChange={e => {
                  setTypedUsername(e.target.value);
                  if (status.kind === 'wrong') setStatus({ kind: 'idle' });
                }}
                onKeyDown={e => e.key === 'Enter' && submit(pin)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                disabled={busy}
                className="min-h-[52px] w-full rounded-lg border border-line bg-card px-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:ring-2 focus:ring-teal/20"
              />
            </div>
          ) : (
            <div role="radiogroup" aria-label="Demo profiles" className="tw-enter overflow-hidden rounded-2xl border border-line">
              {demoProfiles.map(p => {
                const selected = p.username === demoUsername;
                return (
                  <button
                    key={p.username}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setDemoUsername(p.username);
                      setPin('');
                      setStatus({ kind: 'idle' });
                    }}
                    className={`flex w-full items-center gap-3 border-l-4 px-4 py-3 text-left outline-none transition-colors [&:not(:last-child)]:border-b [&:not(:last-child)]:border-b-line focus-visible:bg-surface-container-low ${
                      selected ? 'border-l-saffron bg-surface-container-low' : 'border-l-transparent hover:bg-surface-container-low/60'
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-label-lg text-on-secondary-fixed">
                      {p.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-lg text-ink">{p.name}</span>
                      <span className="block text-body-md text-ink-muted">{p.username}</span>
                    </span>
                    {selected && <CheckCircle2 size={24} strokeWidth={STROKE} className="tw-dot shrink-0 text-teal" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Passcode dots */}
          <div className="mt-6 text-center">
            <p className="text-body-md text-ink">
              {mode === 'demo' ? 'Enter your 4-digit passcode' : 'Passcode'}
            </p>
            <div key={shakeKey} className={`mt-3 flex justify-center gap-4 ${shakeKey ? 'tw-shake' : ''}`} aria-hidden="true">
              {Array.from({ length: PIN_LENGTH }, (_, i) => {
                const filled = i < pin.length;
                const red = isError && pin.length === 0;
                return (
                  <span
                    key={`${i}-${filled}`}
                    className={`h-4 w-4 rounded-full border-[1.5px] transition-colors ${
                      red
                        ? 'border-danger bg-danger'
                        : filled
                          ? status.kind === 'success'
                            ? 'tw-dot border-money-in bg-money-in'
                            : 'tw-dot border-petrol bg-petrol'
                          : 'border-outline'
                    }`}
                  />
                );
              })}
            </div>
            <p className="sr-only" aria-live="polite">
              {pin.length} of {PIN_LENGTH} digits entered
            </p>
            <p
              role="alert"
              className={`mt-3 flex min-h-5 items-center justify-center gap-1.5 text-body-md text-danger transition-opacity ${errorText ? 'opacity-100' : 'opacity-0'}`}
            >
              {errorText && <AlertCircle size={18} strokeWidth={STROKE} />}
              {errorText}
            </p>
            {mode === 'demo' && selectedDemo && (
              <p className="mt-1 text-body-sm text-ink-muted">
                Demo passcode for {selectedDemo.name.split(' ')[0]}: <span className="tabular-nums text-ink">{selectedDemo.pin}</span>
              </p>
            )}
          </div>

          {/* Keypad */}
          <div className="mx-auto mt-4 grid max-w-[18rem] grid-cols-3 gap-x-6 gap-y-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
              <KeyButton key={d} label={d} onPress={() => pressDigit(d)} disabled={busy || locked} />
            ))}
            <button
              type="button"
              aria-label="Sign in with fingerprint"
              onClick={() => onNotification('Fingerprint sign-in is coming soon')}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-teal outline-none transition hover:bg-surface-container active:scale-95 focus-visible:ring-2 focus-visible:ring-teal"
            >
              <Fingerprint size={28} strokeWidth={STROKE} />
            </button>
            <KeyButton label="0" onPress={() => pressDigit('0')} disabled={busy || locked} />
            <button
              type="button"
              aria-label="Delete last digit"
              onClick={backspace}
              disabled={busy || locked || pin.length === 0}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-ink outline-none transition hover:bg-surface-container active:scale-95 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-teal"
            >
              <Delete size={26} strokeWidth={STROKE} />
            </button>
          </div>

          {/* Remember device */}
          {mode === 'username' && (
            <label className="mt-6 flex min-h-[44px] cursor-pointer items-center justify-between">
              <span className="text-body-lg text-ink">Remember this device</span>
              <input
                type="checkbox"
                className="peer sr-only"
                checked={remember}
                onChange={e => setRememberChoice(e.target.checked)}
              />
              <span className="relative h-8 w-14 rounded-full bg-surface-container-highest transition-colors peer-checked:bg-teal peer-focus-visible:ring-2 peer-focus-visible:ring-teal peer-focus-visible:ring-offset-2 after:absolute after:left-1 after:top-1 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-6" />
            </label>
          )}

          <button
            type="button"
            onClick={() => submit(pin)}
            disabled={busy || locked || !username || pin.length !== PIN_LENGTH}
            className={`mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full text-label-lg outline-none transition active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
              status.kind === 'success' ? 'bg-money-in text-white' : 'bg-petrol text-white hover:bg-primary disabled:bg-petrol/40'
            }`}
          >
            {status.kind === 'checking' && <Loader2 size={20} strokeWidth={STROKE} className="animate-spin" />}
            {status.kind === 'success' && <Check size={20} strokeWidth={2.25} className="tw-dot" />}
            {status.kind === 'checking' ? 'Checking…' : status.kind === 'success' ? 'Signed in' : 'Log in'}
          </button>

          <div className="mt-5 flex items-center justify-center gap-6">
            {mode === 'username' ? (
              <button type="button" onClick={() => switchMode('demo')} className="min-h-[44px] text-label-lg text-teal hover:underline">
                Try a demo account
              </button>
            ) : (
              <button type="button" onClick={onSignup} className="min-h-[44px] text-label-lg text-teal hover:underline">
                Open an account
              </button>
            )}
            <button type="button" onClick={onForgotPin} className="min-h-[44px] text-label-lg text-ink-muted hover:text-teal hover:underline">
              Forgot passcode?
            </button>
          </div>

          <p className="mt-4 text-center text-body-sm text-ink-muted">Demo app. No real money is moved.</p>
        </div>
      </section>
    </div>
  );
}

function KeyButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-low font-heading text-headline-md text-ink outline-none transition duration-100 hover:bg-surface-container active:scale-90 active:bg-secondary-container/60 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-teal"
    >
      {label}
    </button>
  );
}
