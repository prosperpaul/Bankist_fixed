'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Check, CheckCircle2, Copy, FileImage, Lock, ShieldCheck } from 'lucide-react';

import { weakPinReason } from '@/lib/pinRules';
import PinPad from '@/components/ui/PinPad';
import { Field, Heading, inputClass, PhoneField, primaryButton, useTouched } from '@/components/ui/Form';
import { ageOn, nigerianStates, validEmail, validPhone, type SignupData } from './types';

const STROKE = 1.75;
const input = inputClass;
const primary = primaryButton;

type Update = (patch: Partial<SignupData>) => void;

// ---------------------------------------------------------------- 1. Email

export function EmailStep({
  data,
  onUpdate,
  onNext,
  onLogin,
}: {
  data: SignupData;
  onUpdate: Update;
  onNext: () => void;
  onLogin: () => void;
}) {
  const { seen, touch, touchAll } = useTouched();
  const error = validEmail(data.email) ? null : data.email ? 'Enter an email like name@example.com' : 'Enter your email address';
  return (
    <form
      noValidate
      onSubmit={e => {
        e.preventDefault();
        touchAll();
        if (!error) onNext();
      }}
    >
      <Heading title="Open your account" text="It takes about 5 minutes. Have your BVN and an ID card ready." />
      <Field label="Email address" error={seen('email') ? error : null}>
        {p => (
          <input
            {...p}
            type="email"
            autoComplete="email"
            autoFocus
            value={data.email}
            onChange={e => onUpdate({ email: e.target.value })}
            onBlur={touch('email')}
            placeholder="you@example.com"
          />
        )}
      </Field>
      <button type="submit" className={`${primary} mt-4`}>
        Continue
      </button>
      <p className="mt-6 text-center text-body-md text-ink-muted">
        Already have an account?{' '}
        <button type="button" onClick={onLogin} className="min-h-[44px] text-label-lg text-teal outline-none hover:underline focus-visible:underline">
          Log in
        </button>
      </p>
    </form>
  );
}

// ---------------------------------------------------------------- 2. About you

export function AboutStep({ data, onUpdate, onNext }: { data: SignupData; onUpdate: Update; onNext: () => void }) {
  const { seen, touch, touchAll } = useTouched();
  const [today] = useState(() => new Date());
  const age = ageOn(data.dob, today);
  const errors = {
    firstName: data.firstName.trim().length < 2 ? 'Enter your first name' : null,
    lastName: data.lastName.trim().length < 2 ? 'Enter your last name' : null,
    dob: age === null ? 'Enter your date of birth' : age < 18 ? 'You need to be 18 or older' : age > 120 ? 'Check the year' : null,
    street: data.street.trim().length < 4 ? 'Enter your street address' : null,
    city: data.city.trim().length < 2 ? 'Enter your city or town' : null,
    state: data.state ? null : 'Choose your state',
  };
  const ok = Object.values(errors).every(e => !e);
  const maxDob = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()).toISOString().slice(0, 10);

  return (
    <form
      noValidate
      onSubmit={e => {
        e.preventDefault();
        touchAll();
        if (ok) onNext();
      }}
    >
      <Heading title="About you" text="Use your name exactly as it appears on your ID." />
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" error={seen('firstName') ? errors.firstName : null}>
          {p => (
            <input {...p} autoComplete="given-name" value={data.firstName} onChange={e => onUpdate({ firstName: e.target.value })} onBlur={touch('firstName')} placeholder="Adaeze" />
          )}
        </Field>
        <Field label="Last name" error={seen('lastName') ? errors.lastName : null}>
          {p => (
            <input {...p} autoComplete="family-name" value={data.lastName} onChange={e => onUpdate({ lastName: e.target.value })} onBlur={touch('lastName')} placeholder="Okafor" />
          )}
        </Field>
      </div>
      <Field label="Date of birth" error={seen('dob') ? errors.dob : null} hint="You need to be 18 or older.">
        {p => <input {...p} type="date" autoComplete="bday" max={maxDob} value={data.dob} onChange={e => onUpdate({ dob: e.target.value })} onBlur={touch('dob')} />}
      </Field>

      <h2 className="mb-3 mt-4 font-heading text-headline-sm text-ink">Home address</h2>
      <Field label="Street address" error={seen('street') ? errors.street : null}>
        {p => (
          <input {...p} autoComplete="street-address" value={data.street} onChange={e => onUpdate({ street: e.target.value })} onBlur={touch('street')} placeholder="12 Admiralty Way, Lekki Phase 1" />
        )}
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="City or town" error={seen('city') ? errors.city : null}>
          {p => <input {...p} autoComplete="address-level2" value={data.city} onChange={e => onUpdate({ city: e.target.value })} onBlur={touch('city')} placeholder="Lagos" />}
        </Field>
        <Field label="State" error={seen('state') ? errors.state : null}>
          {p => (
            <select {...p} value={data.state} onChange={e => onUpdate({ state: e.target.value })} onBlur={touch('state')}>
              <option value="">Choose…</option>
              {nigerianStates.map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <button type="submit" className={`${primary} mt-2`}>
        Continue
      </button>
    </form>
  );
}

// ---------------------------------------------------------------- 3. Identity

export function IdentityStep({ data, onUpdate, onNext }: { data: SignupData; onUpdate: Update; onNext: () => void }) {
  const { seen, touch, touchAll } = useTouched();
  const bvnError = /^\d{11}$/.test(data.bvn) ? null : data.bvn ? 'Your BVN has 11 digits' : 'Enter your BVN';
  const ok = !bvnError && !!data.idFile && !!data.selfieFile;

  return (
    <form
      noValidate
      onSubmit={e => {
        e.preventDefault();
        touchAll();
        if (ok) onNext();
      }}
    >
      <Heading title="Verify your identity" text="Nigerian banks are required to confirm who you are before opening an account." />
      <Field label="Bank Verification Number (BVN)" error={seen('bvn') ? bvnError : null} hint="Dial *565*0# on your registered line to get it.">
        {p => (
          <input
            {...p}
            inputMode="numeric"
            autoComplete="off"
            maxLength={11}
            value={data.bvn}
            onChange={e => onUpdate({ bvn: e.target.value.replace(/\D/g, '').slice(0, 11) })}
            onBlur={touch('bvn')}
            placeholder="22123456789"
            className={`${p.className} tracking-[0.15em] tabular-nums`}
          />
        )}
      </Field>

      <div className="mt-2 space-y-3">
        <FilePick
          icon={FileImage}
          title="Photo of your ID"
          hint="NIN slip, driver’s licence, voter’s card or passport"
          file={data.idFile}
          missing={seen('files') && !data.idFile}
          onPick={name => onUpdate({ idFile: name })}
        />
        <FilePick
          icon={Camera}
          title="A selfie"
          hint="Face the camera in good light, no glasses"
          file={data.selfieFile}
          missing={seen('files') && !data.selfieFile}
          capture
          onPick={name => onUpdate({ selfieFile: name })}
        />
      </div>

      <p className="mt-4 flex items-start gap-2 text-body-sm text-ink-muted">
        <Lock size={16} strokeWidth={STROKE} className="mt-0.5 shrink-0" />
        In this demo your photos stay on your device: nothing is uploaded.
      </p>
      <button type="submit" onClick={() => touch('files')()} className={`${primary} mt-5`}>
        Continue
      </button>
    </form>
  );
}

function FilePick({
  icon: Icon,
  title,
  hint,
  file,
  missing,
  capture = false,
  onPick,
}: {
  icon: typeof Camera;
  title: string;
  hint: string;
  file: string;
  missing: boolean;
  capture?: boolean;
  onPick: (name: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className={`flex min-h-[72px] w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
          file ? 'border-teal bg-secondary-container/30' : missing ? 'border-danger bg-card' : 'border-dashed border-line bg-card hover:border-teal/50'
        }`}
      >
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${file ? 'bg-teal text-white' : 'bg-surface-container text-teal'}`}>
          {file ? <Check size={20} strokeWidth={2.25} /> : <Icon size={20} strokeWidth={STROKE} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-lg text-ink">{title}</span>
          <span className="block truncate text-body-sm text-ink-muted">{file || hint}</span>
        </span>
        <span className="shrink-0 text-label-md text-teal">{file ? 'Change' : 'Add'}</span>
      </button>
      {missing && <span className="mt-1 block text-body-sm text-danger">Add this to continue</span>}
      <input
        ref={ref}
        type="file"
        accept="image/*,.pdf"
        {...(capture ? { capture: 'user' as const } : {})}
        className="sr-only"
        tabIndex={-1}
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) onPick(f.name);
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------- 4. Phone

const RESEND_SECONDS = 30;

export function PhoneStep({ data, onUpdate, onNext }: { data: SignupData; onUpdate: Update; onNext: () => void }) {
  const [sent, setSent] = useState<{ code: string; at: number } | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [touched, setTouched] = useState(false);
  const phoneError = validPhone(data.phone) ? null : 'Enter a Nigerian mobile number, like 803 123 4567';

  // Count down to "resend" while a code is out.
  useEffect(() => {
    if (!sent) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sent]);
  const wait = sent ? Math.max(0, RESEND_SECONDS - Math.floor((now - sent.at) / 1000)) : 0;

  const send = () => {
    setTouched(true);
    if (phoneError) return;
    // Demo: the "SMS" code is shown on screen instead of being texted.
    setSent({ code: String(Math.floor(100000 + Math.random() * 900000)), at: Date.now() });
    setNow(Date.now());
    setCode('');
    setError('');
  };

  const check = (value: string) => {
    if (!sent) return;
    if (value === sent.code) {
      onUpdate({ phoneVerified: true });
      onNext();
    } else {
      setError("That code doesn't match. Check it and try again.");
    }
  };

  return (
    <div>
      <Heading title="Your phone number" text="We’ll text you a code to confirm it’s yours." />
      <PhoneField
        autoFocus
        value={data.phone}
        onChange={digits => {
          onUpdate({ phone: digits, phoneVerified: false });
          setSent(null);
        }}
        onBlur={() => setTouched(true)}
        error={touched ? phoneError : null}
      />

      {!sent ? (
        <button type="button" onClick={send} className={`${primary} mt-2`}>
          Send code
        </button>
      ) : (
        <div className="tw-enter mt-2">
          <p className="rounded-xl border border-teal/30 bg-secondary-container/40 px-4 py-3 text-body-md text-ink">
            Demo: your code is <strong className="font-heading tracking-[0.2em]">{sent.code}</strong>
          </p>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-label-md text-ink">6-digit code</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              value={code}
              onChange={e => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(v);
                setError('');
                if (v.length === 6) check(v);
              }}
              aria-invalid={!!error}
              className={`${input} text-center font-heading text-headline-md tracking-[0.5em] tabular-nums ${error ? 'border-danger' : 'border-line'}`}
            />
            <span role="alert" className="mt-1 block min-h-5 text-body-sm text-danger">
              {error}
            </span>
          </label>
          <button
            type="button"
            onClick={send}
            disabled={wait > 0}
            className="mt-1 min-h-[44px] w-full rounded-full text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal disabled:text-ink-muted disabled:no-underline"
          >
            {wait > 0 ? `Send a new code in 0:${String(wait).padStart(2, '0')}` : 'Send a new code'}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 5. Passcode

export function PasscodeStep({
  onCreate,
  title = 'Create your passcode',
  text = 'You’ll use these 4 digits to log in and approve transfers.',
}: {
  /** Returns a message to show, or null when it worked. */
  onCreate: (pin: string) => Promise<string | null>;
  title?: string;
  text?: string;
}) {
  const [phase, setPhase] = useState<'new' | 'confirm'>('new');
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const fail = (message: string) => {
    setPin('');
    setError(message);
    setShake(s => s + 1);
  };

  const complete = async (value: string) => {
    if (phase === 'new') {
      const weak = weakPinReason(value);
      if (weak) return fail(weak);
      setFirst(value);
      setPin('');
      setPhase('confirm');
      return;
    }
    if (value !== first) {
      setPhase('new');
      return fail("Those didn't match. Choose your passcode again.");
    }
    setBusy(true);
    const problem = await onCreate(value);
    setBusy(false);
    if (problem) {
      setPhase('new');
      fail(problem);
    }
  };

  return (
    <div key={phase} className="tw-slide-in">
      <Heading
        title={phase === 'new' ? title : 'Enter it again'}
        text={phase === 'new' ? text : 'Just to be sure.'}
      />
      <PinPad
        value={pin}
        onChange={v => {
          setPin(v);
          if (v) setError('');
        }}
        onComplete={complete}
        error={error}
        busy={busy}
        shakeKey={shake}
      />
      {busy && <p className="sr-only">Opening your account</p>}
    </div>
  );
}

// ---------------------------------------------------------------- 6. Done

export function DoneStep({
  firstName,
  username,
  onStart,
}: {
  firstName: string;
  username: string;
  onStart: () => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col items-center pt-6 text-center">
      <span className="tw-toast flex h-20 w-20 items-center justify-center rounded-full bg-money-in/15 text-money-in">
        <CheckCircle2 size={44} strokeWidth={1.5} />
      </span>
      <h1 className="mt-5 font-heading text-headline-lg text-ink">Welcome to Bankist{firstName ? `, ${firstName}` : ''}</h1>
      <p className="mt-2 text-body-lg text-ink-muted">Your account is open and ready to use.</p>

      <div className="mt-6 w-full rounded-2xl border border-line bg-card p-5 text-left">
        <p className="text-label-md text-ink-muted">Your username</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="font-heading text-headline-sm text-ink">@{username}</span>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(username).catch(() => {});
              setCopied(true);
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-label-lg text-teal outline-none hover:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
          >
            {copied ? <Check size={18} strokeWidth={STROKE} /> : <Copy size={18} strokeWidth={STROKE} />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <p className="mt-2 text-body-sm text-ink-muted">You’ll need it with your passcode to log in. Friends can send you money with it too.</p>
      </div>

      <p className="mt-4 flex items-center gap-2 text-body-sm text-ink-muted">
        <ShieldCheck size={16} strokeWidth={STROKE} className="text-teal" />
        Identity check complete · Tier 3
      </p>
      <button type="button" onClick={onStart} className={`${primary} mt-6`}>
        Go to my account
      </button>
    </div>
  );
}

