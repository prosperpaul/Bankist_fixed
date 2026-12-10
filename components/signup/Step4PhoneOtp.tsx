'use client';

import { useEffect, useRef, useState } from 'react';

interface Step4PhoneOtpProps {
  phone: string;
  onPhoneChange: (v: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

const OTP_LEN = 6;
const EXPECTED_OTP = '482914';

function maskPhone(p: string): string {
  if (!p) return '+1 (555) ••• ••89';
  const digits = p.replace(/\D/g, '');
  if (digits.length < 4) return p;
  const last2 = digits.slice(-2);
  const country = digits.length > 10 ? digits.slice(0, digits.length - 10) : '1';
  const area = digits.slice(-10, -7);
  return `+${country} (${area}) ••• ••${last2}`;
}

export default function Step4PhoneOtp({
  phone,
  onPhoneChange,
  onBack,
  onContinue,
}: Step4PhoneOtpProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LEN).fill(''));
  const [seconds, setSeconds] = useState(45);
  const [error, setError] = useState<string | null>(null);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneSet = phone.length > 0;

  useEffect(() => {
    if (!phoneSet || seconds <= 0) return;
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, phoneSet]);

  const handleDigit = (index: number, value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 1);
    setError(null);
    setDigits(prev => {
      const next = [...prev];
      next[index] = v;
      return next;
    });
    if (v && index < OTP_LEN - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LEN);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LEN).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    refs.current[Math.min(pasted.length, OTP_LEN - 1)]?.focus();
  };

  const verify = () => {
    const code = digits.join('');
    if (code.length !== OTP_LEN) return;
    if (code === EXPECTED_OTP || code === '000000') {
      onContinue();
    } else {
      setError(`Invalid code. Try ${EXPECTED_OTP} for this demo.`);
    }
  };

  const resend = () => {
    setSeconds(45);
    setDigits(Array(OTP_LEN).fill(''));
    setError(null);
  };

  const mm = Math.floor(seconds / 60);
  const ss = (seconds % 60).toString().padStart(2, '0');
  const complete = digits.every(d => d.length === 1);

  return (
    <div className="w-full max-w-md">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 4 of 6
          </span>
          <span className="text-white/40">67%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] transition-all duration-500 ease-out"
            style={{ width: '67%' }}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl shadow-2xl shadow-black/40 md:p-10">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed]/30 to-[#06b6d4]/30">
            <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 26 }}>
              phonelink_lock
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Verify your{' '}
            <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">
              phone
            </span>
          </h1>
          {phoneSet ? (
            <p className="mt-2 text-sm text-white/50">
              We&apos;ve sent a 6-digit code to{' '}
              <span className="font-semibold text-white">{maskPhone(phone)}</span>
            </p>
          ) : (
            <p className="mt-2 text-sm text-white/50">
              Enter your phone number to receive a verification code.
            </p>
          )}
        </div>

        {!phoneSet ? (
          <form
            className="space-y-5"
            onSubmit={e => {
              e.preventDefault();
              if (phone.trim().length >= 7) setSeconds(45);
            }}
          >
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-white/60">
                PHONE NUMBER
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={e => onPhoneChange(e.target.value)}
                placeholder="+1 (555) 123 4589"
                autoComplete="tel"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-base text-white placeholder-white/30 outline-none transition focus:border-[#a78bfa]/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#a78bfa]/20"
              />
            </div>
            <button
              type="submit"
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98]"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Send code
                <span className="material-symbols-outlined transition group-hover:translate-x-1" style={{ fontSize: 20 }}>
                  arrow_forward
                </span>
              </span>
            </button>
          </form>
        ) : (
          <form
            className="space-y-6"
            onSubmit={e => {
              e.preventDefault();
              verify();
            }}
          >
            <div className="flex justify-between gap-2" onPaste={handlePaste}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={el => {
                    refs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleDigit(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="h-14 w-12 rounded-2xl border border-white/10 bg-white/[0.03] text-center text-2xl font-bold text-white outline-none transition focus:border-[#a78bfa]/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#a78bfa]/20 md:h-16 md:w-14"
                />
              ))}
            </div>

            {error && (
              <p className="-mt-2 text-center text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={!complete}
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Verify &amp; continue
                <span className="material-symbols-outlined transition group-hover:translate-x-1" style={{ fontSize: 20 }}>
                  arrow_forward
                </span>
              </span>
            </button>

            <div className="text-center">
              <p className="text-xs text-white/40">Didn&apos;t receive the code?</p>
              <button
                type="button"
                onClick={resend}
                disabled={seconds > 0}
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[#a78bfa] transition hover:text-[#c4b5fd] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>refresh</span>
                {seconds > 0 ? `Resend code (${mm}:${ss})` : 'Resend code'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3.5">
        <span className="material-symbols-outlined mt-0.5 text-[#a78bfa]" style={{ fontSize: 16 }}>
          info
        </span>
        <p className="text-xs leading-relaxed text-white/50">
          Bankist agents will never ask for your verification code over the phone or email.
        </p>
      </div>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-[#a78bfa] transition hover:text-[#c4b5fd]"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
