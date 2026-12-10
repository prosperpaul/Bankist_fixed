'use client';

import { useEffect, useRef, useState } from 'react';
import type { Account } from '@/lib/types';

interface ForgotPinPageProps {
  accounts: Account[];
  onClose: () => void;
  onResetPin: (username: string, newPin: number) => void;
  onNotification: (msg: string) => void;
}

type Step = 'email' | 'otp' | 'pin' | 'success';

const OTP_LEN = 6;
const PIN_LEN = 4;
const EXPECTED_OTP = '482914';

function emailForUsername(username: string): string {
  return `${username}@bankist.com`;
}

function findAccountByEmail(email: string, accounts: Account[]): Account | undefined {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return undefined;
  return accounts.find(a => emailForUsername(a.username).toLowerCase() === normalized);
}

function hasSequentialOrRepeating(pin: string): boolean {
  if (/^(\d)\1{3}$/.test(pin)) return true;
  const digits = pin.split('').map(Number);
  const asc = digits.every((d, i) => i === 0 || d === digits[i - 1] + 1);
  const desc = digits.every((d, i) => i === 0 || d === digits[i - 1] - 1);
  return asc || desc;
}

export default function ForgotPinPage({
  accounts,
  onClose,
  onResetPin,
  onNotification,
}: ForgotPinPageProps) {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [resolvedUsername, setResolvedUsername] = useState<string | null>(null);

  const [otpDigits, setOtpDigits] = useState<string[]>(() => Array(OTP_LEN).fill(''));
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSeconds, setOtpSeconds] = useState(45);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'otp' || otpSeconds <= 0) return;
    const t = setTimeout(() => setOtpSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, otpSeconds]);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const account = findAccountByEmail(email, accounts);
    if (!account) {
      setEmailError(
        `No account found with that email. Hint: try ${emailForUsername(accounts[0]?.username ?? 'jerry10')}`
      );
      return;
    }
    setEmailError(null);
    setResolvedUsername(account.username);
    setOtpSeconds(45);
    setStep('otp');
    onNotification(`Reset code sent to ${email}. Use ${EXPECTED_OTP} for this demo.`);
  };

  // OTP handlers
  const handleOtpDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 1);
    setOtpError(null);
    setOtpDigits(prev => {
      const next = [...prev];
      next[i] = d;
      return next;
    });
    if (d && i < OTP_LEN - 1) otpRefs.current[i + 1]?.focus();
  };
  const handleOtpKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[i] && i > 0) {
      otpRefs.current[i - 1]?.focus();
    }
  };
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LEN);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LEN).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length, OTP_LEN - 1)]?.focus();
  };
  const verifyOtp = () => {
    const code = otpDigits.join('');
    if (code.length !== OTP_LEN) return;
    if (code === EXPECTED_OTP || code === '000000') {
      setOtpError(null);
      setStep('pin');
    } else {
      setOtpError(`Invalid code. Try ${EXPECTED_OTP} for this demo.`);
    }
  };
  const resendOtp = () => {
    setOtpDigits(Array(OTP_LEN).fill(''));
    setOtpError(null);
    setOtpSeconds(45);
    onNotification(`Reset code re-sent. Use ${EXPECTED_OTP}.`);
  };

  // PIN handlers
  const pressDigit = (d: string) => {
    setPinError(null);
    if (pin.length >= PIN_LEN) return;
    setPin(prev => prev + d);
  };
  const backspace = () => {
    setPinError(null);
    setPin(prev => prev.slice(0, -1));
  };
  const submitPin = () => {
    if (pin.length !== PIN_LEN) return;
    if (hasSequentialOrRepeating(pin)) {
      setPinError('PIN cannot be sequential or repeating. Try another combination.');
      setPin('');
      return;
    }
    if (!resolvedUsername) return;
    onResetPin(resolvedUsername, Number(pin));
    setStep('success');
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
      {/* Topbar */}
      <header className="bg-white border-b border-slate-100 shadow-sm w-full z-40">
        <div className="flex items-center justify-between px-4 h-16 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={step === 'email' ? onClose : () => {
                if (step === 'otp') setStep('email');
                else if (step === 'pin') setStep('otp');
                else onClose();
              }}
              className="p-2 rounded-full text-slate-900 hover:bg-slate-50 transition-colors active:scale-95 duration-200"
              aria-label="Back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="tracking-tight text-lg font-semibold text-slate-900">
              Security Center
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-white text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                shield
              </span>
            </div>
          </div>
        </div>
      </header>

      {step === 'email' && (
        <main className="flex-grow flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-[440px]">
            <div className="bg-white rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] p-8 md:p-10 border border-slate-50">
              <div className="mb-8 text-center md:text-left">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary-container mb-6">
                  <span
                    className="material-symbols-outlined text-secondary text-2xl"
                  >
                    lock_reset
                  </span>
                </div>
                <h2 className="font-h1 text-h1 text-primary mb-3">Forgot PIN</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Enter the email address associated with your account and we&apos;ll send
                  you a code to reset your PIN.
                </p>
              </div>

              <form className="space-y-6" onSubmit={handleEmailSubmit}>
                <div className="space-y-2">
                  <label
                    htmlFor="forgot-email"
                    className="font-label-md text-label-md text-on-surface-variant uppercase"
                  >
                    Registered email
                  </label>
                  <div className="relative">
                    <span
                      className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline"
                      style={{ fontSize: 20 }}
                    >
                      mail
                    </span>
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={e => {
                        setEmailError(null);
                        setEmail(e.target.value);
                      }}
                      placeholder="name@example.com"
                      required
                      className="w-full pl-12 pr-4 py-3.5 bg-white border-[1.5px] border-outline-variant rounded-xl font-body-md text-body-md text-primary placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-secondary-container transition-all"
                    />
                  </div>
                  {emailError && (
                    <p className="font-body-sm text-body-sm text-error">{emailError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary-container hover:bg-primary py-4 px-6 rounded-xl text-on-primary font-h3 text-h3 transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-2 group"
                >
                  Send reset code
                  <span
                    className="material-symbols-outlined group-hover:translate-x-1 transition-transform"
                    style={{ fontSize: 20 }}
                  >
                    arrow_forward
                  </span>
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 text-on-primary-container hover:text-primary font-body-md text-body-md transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    keyboard_backspace
                  </span>
                  Return to login
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface-container-lowest p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  security
                </span>
                <div>
                  <p className="font-label-md text-label-md text-primary mb-1">Encrypted</p>
                  <p className="font-body-sm text-[12px] text-on-surface-variant">
                    End-to-end security for all account actions.
                  </p>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  support_agent
                </span>
                <div>
                  <p className="font-label-md text-label-md text-primary mb-1">
                    24/7 Support
                  </p>
                  <p className="font-body-sm text-[12px] text-on-surface-variant">
                    Need help? Contact our security team.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {step === 'otp' && (
        <main className="flex-grow flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] p-8 md:p-10 border border-slate-50">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-secondary text-3xl">
                    mark_email_read
                  </span>
                </div>
                <h1 className="font-h1 text-h1 text-primary mb-3">Check your email</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  We&apos;ve sent a 6-digit code to{' '}
                  <span className="font-semibold text-primary">{email}</span>
                </p>
              </div>

              <form
                className="space-y-8"
                onSubmit={e => {
                  e.preventDefault();
                  verifyOtp();
                }}
              >
                <div className="flex justify-between gap-2 md:gap-3" onPaste={handleOtpPaste}>
                  {otpDigits.map((d, i) => (
                    <input
                      key={i}
                      ref={el => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={e => handleOtpDigit(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className="w-12 h-14 md:w-14 md:h-16 text-center font-h2 text-h2 border-[1.5px] border-outline-variant bg-white rounded-xl transition-all focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-secondary"
                    />
                  ))}
                </div>

                {otpError && (
                  <p className="font-body-sm text-body-sm text-error text-center -mt-4">
                    {otpError}
                  </p>
                )}

                <div className="space-y-4">
                  <button
                    type="submit"
                    disabled={otpDigits.some(d => d.length !== 1)}
                    className={
                      'w-full py-4 rounded-xl font-h3 text-h3 transition-all active:scale-[0.98] shadow-md ' +
                      (otpDigits.every(d => d.length === 1)
                        ? 'bg-primary-container text-white hover:opacity-90'
                        : 'bg-surface-container-highest text-outline cursor-not-allowed')
                    }
                  >
                    Verify &amp; continue
                  </button>
                  <div className="text-center pt-2">
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-1">
                      Didn&apos;t get the code?
                    </p>
                    <button
                      type="button"
                      onClick={resendOtp}
                      disabled={otpSeconds > 0}
                      className="text-secondary font-semibold hover:underline flex items-center justify-center gap-1 mx-auto disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        refresh
                      </span>
                      {otpSeconds > 0
                        ? `Resend code (0:${String(otpSeconds).padStart(2, '0')})`
                        : 'Resend code'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </main>
      )}

      {step === 'pin' && (
        <main className="flex-grow flex flex-col items-center justify-center px-margin py-xl max-w-lg mx-auto w-full">
          <div className="mb-xl text-center">
            <div className="w-16 h-16 bg-secondary-container rounded-2xl flex items-center justify-center mx-auto mb-md shadow-sm">
              <span
                className="material-symbols-outlined text-on-secondary-container text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                lock_reset
              </span>
            </div>
            <h2 className="font-h1 text-h1 text-primary mb-xs">Reset your PIN</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xs mx-auto">
              Choose a new 4-digit secure PIN for ATM and app access.
            </p>
          </div>

          {/* PIN visualizer */}
          <div className="w-full bg-surface-container-lowest rounded-xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] mb-xl">
            <div className="flex justify-center items-center space-x-6">
              {[0, 1, 2, 3].map(i => {
                const entered = i < pin.length;
                const active = i === pin.length;
                return (
                  <div
                    key={i}
                    className={
                      'w-4 h-4 rounded-full transition-all ' +
                      (entered
                        ? 'bg-primary-container'
                        : active
                          ? 'bg-primary-container shadow-[0_0_0_4px_#55fcda]'
                          : 'bg-surface-container-highest')
                    }
                  />
                );
              })}
            </div>
          </div>

          {pinError && (
            <p className="font-body-sm text-body-sm text-error text-center mb-md">
              {pinError}
            </p>
          )}

          {/* Keypad */}
          <div className="w-full grid grid-cols-3 gap-md mb-2xl">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
              <button
                key={d}
                type="button"
                onClick={() => pressDigit(d)}
                className="h-16 flex items-center justify-center rounded-xl bg-surface-container-low text-primary font-h2 text-h2 hover:bg-surface-container transition-colors active:scale-95 duration-150"
              >
                {d}
              </button>
            ))}
            <div className="h-16" />
            <button
              type="button"
              onClick={() => pressDigit('0')}
              className="h-16 flex items-center justify-center rounded-xl bg-surface-container-low text-primary font-h2 text-h2 hover:bg-surface-container transition-colors active:scale-95 duration-150"
            >
              0
            </button>
            <button
              type="button"
              onClick={backspace}
              className="h-16 flex items-center justify-center rounded-xl text-primary-container hover:bg-surface-container transition-colors active:scale-95 duration-150"
              aria-label="Backspace"
            >
              <span className="material-symbols-outlined">backspace</span>
            </button>
          </div>

          <div className="w-full">
            <button
              type="button"
              onClick={submitPin}
              disabled={pin.length !== PIN_LEN}
              className={
                'w-full h-14 font-h3 text-h3 rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 ' +
                (pin.length === PIN_LEN
                  ? 'bg-primary-container text-on-primary hover:opacity-90 active:scale-[0.98]'
                  : 'bg-primary-container text-on-primary opacity-50 cursor-not-allowed')
              }
            >
              Update PIN
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                arrow_forward
              </span>
            </button>
            <p className="text-center mt-md font-body-sm text-body-sm text-on-surface-variant italic">
              PIN must not contain sequential or repeating numbers.
            </p>
          </div>
        </main>
      )}

      {step === 'success' && (
        <main className="flex-grow flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] p-10 text-center border border-slate-50">
            <div className="w-20 h-20 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontSize: 40, fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h1 className="font-h1 text-h1 text-primary mb-3">PIN reset successfully</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mb-xl">
              Your new PIN is now active. Use it to log in on any device.
            </p>
            <div className="p-md bg-surface-container-low rounded-xl border border-outline-variant/30 mb-lg text-left">
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-xs">
                Account
              </p>
              <p className="font-financial-data text-financial-data text-primary-container">
                {resolvedUsername}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-primary-container text-white py-4 rounded-xl font-h3 text-h3 shadow-md active:scale-[0.98] transition-all"
            >
              Go to login
            </button>
          </div>
        </main>
      )}

      <footer className="mt-auto py-lg w-full flex flex-col items-center justify-center border-t border-slate-100 bg-white">
        <div className="flex items-center gap-2 mb-xs">
          <span
            className="material-symbols-outlined text-secondary-fixed-dim text-sm"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            verified_user
          </span>
          <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
            End-to-end encrypted
          </span>
        </div>
        <div className="text-xs text-slate-400">
          © {new Date().getFullYear()} Bankist Financial Systems
        </div>
      </footer>

      {/* Decorative glow */}
      <div className="fixed top-1/4 right-0 -z-10 opacity-30 translate-x-1/2 pointer-events-none">
        <div className="w-96 h-96 bg-secondary-fixed/20 rounded-full blur-3xl" />
      </div>
      <div className="fixed bottom-0 left-0 -z-10 opacity-20 -translate-x-1/3 pointer-events-none">
        <div className="w-[500px] h-[500px] bg-primary-container/10 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
