'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

import SignupShell from '@/components/signup/SignupShell';
import { PasscodeStep } from '@/components/signup/SignupSteps';
import { validEmail, validPhone } from '@/components/signup/types';
import { Field, Heading, inputClass, PhoneField, primaryButton, useTouched } from '@/components/ui/Form';
import { Toast, useToast } from '@/components/ui/Toast';

const STROKE = 1.75;
const STEPS = 3;
const RESEND_SECONDS = 30;

type Reply = { ok: boolean; error?: string; ticket?: string; demoCode?: string; username?: string };
type Send = (body: Record<string, string>) => Promise<Reply>;

const sendToServer: Send = body =>
  fetch('/api/auth/reset-pin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(r => r.json() as Promise<Reply>)
    .catch(() => ({ ok: false, error: 'We couldn’t reach Bankist. Check your connection.' }));

/**
 * Forgot passcode: confirm email and phone, enter the code, choose a new passcode.
 * The server does every check; see app/api/auth/reset-pin.
 */
export default function ForgotPinPage({
  onClose,
  send = sendToServer,
  initialStep = 1,
}: {
  /** Back to the login screen. */
  onClose: () => void;
  /** Talks to the reset route. The preview page passes a fake. */
  send?: Send;
  initialStep?: number;
}) {
  const [step, setStep] = useState(initialStep);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [ticket, setTicket] = useState<{ id: string; code: string; at: number } | null>(null);
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const { toast, show, clear } = useToast();
  const help = () => show('No longer have that phone number? Visit any branch with your ID and we’ll help.');

  // Asks for a code; returns an error message or null.
  const start = async () => {
    const reply = await send({ step: 'start', email, phone });
    if (!reply.ok || !reply.ticket || !reply.demoCode) return reply.error ?? 'Something went wrong. Try again.';
    setTicket({ id: reply.ticket, code: reply.demoCode, at: Date.now() });
    setCode('');
    return null;
  };

  if (step > STEPS) {
    return (
      <SignupShell step={0} total={STEPS} onHelp={help}>
        <div className="flex flex-col items-center pt-6 text-center">
          <span className="tw-toast flex h-20 w-20 items-center justify-center rounded-full bg-money-in/15 text-money-in">
            <CheckCircle2 size={44} strokeWidth={1.5} />
          </span>
          <h1 className="mt-5 font-heading text-headline-lg text-ink">Passcode changed</h1>
          <p className="mt-2 text-body-lg text-ink-muted">
            Log in with {username ? <strong className="text-ink">@{username}</strong> : 'your username'} and your new passcode.
          </p>
          <p className="mt-4 flex items-center gap-2 text-body-sm text-ink-muted">
            <ShieldCheck size={16} strokeWidth={STROKE} className="text-teal" />
            For your safety we’ve logged you out on every device.
          </p>
          <button type="button" onClick={onClose} className={`${primaryButton} mt-8`}>
            Log in
          </button>
        </div>
        <Toast toast={toast} onClose={clear} />
      </SignupShell>
    );
  }

  return (
    <SignupShell step={step} total={STEPS} onBack={() => (step === 1 ? onClose() : setStep(s => s - 1))} onHelp={help}>
      <div key={step} className="tw-slide-in">
        {step === 1 && (
          <DetailsStep
            email={email}
            phone={phone}
            onEmail={setEmail}
            onPhone={setPhone}
            onNext={async () => {
              const problem = await start();
              if (!problem) setStep(2);
              return problem;
            }}
            onLogin={onClose}
          />
        )}
        {step === 2 && ticket && (
          <CodeStep
            email={email}
            ticket={ticket}
            code={code}
            onCode={setCode}
            onResend={start}
            onCheck={async value => {
              const reply = await send({ step: 'check', ticket: ticket.id, code: value });
              if (!reply.ok) return reply.error ?? 'That code doesn’t match.';
              setStep(3);
              return null;
            }}
          />
        )}
        {step === 3 && ticket && (
          <PasscodeStep
            title="Choose a new passcode"
            text="4 digits you haven’t used before. Avoid birthdays and 1234."
            onCreate={async pin => {
              const reply = await send({ step: 'reset', ticket: ticket.id, code, newPin: pin });
              if (!reply.ok) return reply.error ?? 'Something went wrong. Try again.';
              setUsername(reply.username ?? '');
              setStep(STEPS + 1);
              return null;
            }}
          />
        )}
      </div>
      <Toast toast={toast} onClose={clear} />
    </SignupShell>
  );
}

// ---------------------------------------------------------------- 1. Details

function DetailsStep({
  email,
  phone,
  onEmail,
  onPhone,
  onNext,
  onLogin,
}: {
  email: string;
  phone: string;
  onEmail: (v: string) => void;
  onPhone: (v: string) => void;
  onNext: () => Promise<string | null>;
  onLogin: () => void;
}) {
  const { seen, touch, touchAll } = useTouched();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const errors = {
    email: validEmail(email) ? null : email ? 'Enter an email like name@example.com' : 'Enter your email address',
    phone: validPhone(phone) ? null : 'Enter a Nigerian mobile number, like 803 123 4567',
  };

  return (
    <form
      noValidate
      onSubmit={async e => {
        e.preventDefault();
        touchAll();
        if (errors.email || errors.phone || busy) return;
        setBusy(true);
        setProblem((await onNext()) ?? '');
        setBusy(false);
      }}
    >
      <Heading title="Forgot your passcode?" text="Enter the email and mobile number on your account. We’ll send you a code to set a new one." />
      <Field label="Email address" error={seen('email') ? errors.email : null}>
        {p => (
          <input
            {...p}
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={e => {
              onEmail(e.target.value);
              setProblem('');
            }}
            onBlur={touch('email')}
            placeholder="you@example.com"
          />
        )}
      </Field>
      <PhoneField
        value={phone}
        onChange={v => {
          onPhone(v);
          setProblem('');
        }}
        onBlur={touch('phone')}
        error={seen('phone') ? errors.phone : null}
      />
      {problem && (
        <p role="alert" className="tw-enter mb-3 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-body-md text-danger">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${primaryButton} mt-2`}>
        {busy ? 'Checking…' : 'Send code'}
      </button>
      <p className="mt-6 text-center text-body-md text-ink-muted">
        Remembered it?{' '}
        <button type="button" onClick={onLogin} className="min-h-[44px] text-label-lg text-teal outline-none hover:underline focus-visible:underline">
          Log in
        </button>
      </p>
    </form>
  );
}

// ---------------------------------------------------------------- 2. Code

function CodeStep({
  email,
  ticket,
  code,
  onCode,
  onResend,
  onCheck,
}: {
  email: string;
  ticket: { code: string; at: number };
  code: string;
  onCode: (v: string) => void;
  onResend: () => Promise<string | null>;
  onCheck: (code: string) => Promise<string | null>;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const wait = Math.max(0, RESEND_SECONDS - Math.floor((now - ticket.at) / 1000));

  const check = async (value: string) => {
    setBusy(true);
    const problem = await onCheck(value);
    setBusy(false);
    if (problem) {
      setError(problem);
      onCode('');
    }
  };

  return (
    <div>
      <Heading title="Enter your code" text={`We’ve sent a 6-digit code to ${email.trim()} and your phone. It works for 10 minutes.`} />
      <p className="rounded-xl border border-teal/30 bg-secondary-container/40 px-4 py-3 text-body-md text-ink">
        Demo: your code is <strong className="font-heading tracking-[0.2em]">{ticket.code}</strong>
      </p>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-label-md text-ink">6-digit code</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          disabled={busy}
          value={code}
          onChange={e => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 6);
            onCode(v);
            setError('');
            if (v.length === 6) check(v);
          }}
          aria-invalid={!!error}
          className={`${inputClass} text-center font-heading text-headline-md tracking-[0.5em] tabular-nums ${error ? 'border-danger' : 'border-line'}`}
        />
        <span role="alert" className="mt-1 block min-h-5 text-body-sm text-danger">
          {busy ? <span className="text-ink-muted">Checking…</span> : error}
        </span>
      </label>
      <button
        type="button"
        disabled={wait > 0 || busy}
        onClick={async () => {
          setError((await onResend()) ?? '');
          setNow(Date.now());
        }}
        className="mt-1 min-h-[44px] w-full rounded-full text-label-lg text-teal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-teal disabled:text-ink-muted disabled:no-underline"
      >
        {wait > 0 ? `Send a new code in 0:${String(wait).padStart(2, '0')}` : 'Send a new code'}
      </button>
    </div>
  );
}
