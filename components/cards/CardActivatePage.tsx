'use client';

import { useState } from 'react';
import type { Card } from '@/lib/types';

interface CardActivatePageProps {
  card: Card;
  onBack: () => void;
  onActivated: (pin: string) => void;
  onNotification: (msg: string) => void;
}

type Step = 'details' | 'pin' | 'success';

const PIN_LEN = 4;

export default function CardActivatePage({
  card,
  onBack,
  onActivated,
  onNotification,
}: CardActivatePageProps) {
  const [step, setStep] = useState<Step>('details');
  const [last4, setLast4] = useState('');
  const [cvv, setCvv] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinStage, setPinStage] = useState<'enter' | 'confirm'>('enter');
  const [pinError, setPinError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const expectedLast4 = card.maskedPan.slice(-4);

  const verifyDetails = () => {
    if (last4.length !== 4 || cvv.length !== 3) return;
    if (last4 !== expectedLast4) {
      setDetailsError(`Last 4 don’t match. Hint: ${expectedLast4}`);
      return;
    }
    if (cvv !== card.cvv) {
      setDetailsError(`CVV doesn’t match. Hint: ${card.cvv}`);
      return;
    }
    setDetailsError(null);
    setStep('pin');
  };

  const currentPin = pinStage === 'enter' ? pin : confirmPin;
  const setCurrentPin = pinStage === 'enter' ? setPin : setConfirmPin;

  const pressDigit = (d: string) => {
    setPinError(null);
    if (currentPin.length >= PIN_LEN) return;
    const next = currentPin + d;
    setCurrentPin(next);
    if (next.length === PIN_LEN) {
      if (pinStage === 'enter') {
        setTimeout(() => setPinStage('confirm'), 120);
      } else {
        setTimeout(() => {
          if (next === pin) {
            setStep('success');
          } else {
            setPinError("PINs don’t match. Try again.");
            setPin('');
            setConfirmPin('');
            setPinStage('enter');
          }
        }, 120);
      }
    }
  };

  const backspace = () => {
    setPinError(null);
    setCurrentPin(currentPin.slice(0, -1));
  };

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col antialiased pb-24">
      {/* Topbar */}
      <header className="fixed top-0 z-50 bg-white border-b border-slate-100 shadow-sm flex justify-between items-center w-full px-4 h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={step === 'details' ? onBack : () => setStep('details')}
            className="active:scale-95 transition-transform duration-150 p-2 hover:bg-slate-50 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-primary-container">arrow_back</span>
          </button>
          <h1 className="font-semibold text-base tracking-tight text-primary-container">
            {step === 'details'
              ? 'Activate Card'
              : step === 'pin'
                ? 'Set Card PIN'
                : 'Card Activated'}
          </h1>
        </div>
        <button
          onClick={() => onNotification('Help center · coming soon.')}
          className="active:scale-95 transition-transform duration-150 p-2 hover:bg-slate-50 rounded-full"
          aria-label="Help"
        >
          <span className="material-symbols-outlined text-primary-container">help</span>
        </button>
      </header>

      {step === 'details' && (
        <main className="flex-grow pt-24 pb-12 w-full max-w-xl mx-auto px-margin flex flex-col gap-xl">
          {/* Card visual preview */}
          <section className="w-full flex justify-center">
            <div
              className="w-full aspect-[1.586/1] rounded-[1.25rem] shadow-xl p-8 flex flex-col justify-between relative ring-1 ring-white/10 overflow-hidden"
              style={{
                background:
                  'linear-gradient(135deg, #0a2540 0%, #1b3a5a 100%)',
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(85, 252, 218, 0.15) 0%, transparent 60%)',
                }}
              />
              <div className="relative z-10 flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <div className="w-12 h-8 bg-secondary-container/20 rounded-md flex items-center justify-center overflow-hidden border border-secondary-container/30">
                    <div className="w-full h-full bg-secondary-container/40" />
                  </div>
                  <p className="text-secondary-container font-label-md text-label-md tracking-widest mt-2">
                    {card.brandName.toUpperCase()}
                  </p>
                </div>
                <span
                  className="material-symbols-outlined text-secondary-container text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  contactless
                </span>
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex gap-4">
                  <div className="h-6 w-12 bg-white/10 rounded" />
                  <div className="h-6 w-12 bg-white/10 rounded" />
                  <div className="h-6 w-12 bg-white/10 rounded" />
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <p className="text-white font-medium text-lg tracking-tight">
                    {card.holder}
                  </p>
                  <p className="text-white/60 text-sm">Exp {card.expiry}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Activation form */}
          <section className="flex flex-col gap-lg">
            <div className="space-y-2">
              <h2 className="font-h2 text-h2 text-primary-container">Enter card details</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Please provide the requested information from the back of your new physical
                card.
              </p>
            </div>
            <form
              className="space-y-md"
              onSubmit={e => {
                e.preventDefault();
                verifyDetails();
              }}
            >
              <div className="grid grid-cols-2 gap-gutter">
                <div className="space-y-sm">
                  <label
                    htmlFor="last4"
                    className="font-label-md text-label-md text-on-surface uppercase opacity-70"
                  >
                    Last 4 digits
                  </label>
                  <input
                    id="last4"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={last4}
                    onChange={e => {
                      setDetailsError(null);
                      setLast4(e.target.value.replace(/\D/g, '').slice(0, 4));
                    }}
                    placeholder="••••"
                    className="w-full h-14 bg-white border-[1.5px] border-slate-200 rounded-xl text-center font-financial-data text-xl tracking-[0.5em] focus:border-primary-container focus:ring-4 focus:ring-secondary-container/30 transition-all outline-none"
                  />
                </div>
                <div className="space-y-sm">
                  <label
                    htmlFor="cvv"
                    className="font-label-md text-label-md text-on-surface uppercase opacity-70"
                  >
                    CVV
                  </label>
                  <input
                    id="cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={3}
                    value={cvv}
                    onChange={e => {
                      setDetailsError(null);
                      setCvv(e.target.value.replace(/\D/g, '').slice(0, 3));
                    }}
                    placeholder="•••"
                    className="w-full h-14 bg-white border-[1.5px] border-slate-200 rounded-xl text-center font-financial-data text-xl tracking-[0.5em] focus:border-primary-container focus:ring-4 focus:ring-secondary-container/30 transition-all outline-none"
                  />
                </div>
              </div>
              {detailsError && (
                <p className="text-body-sm text-error">{detailsError}</p>
              )}
              <div className="pt-xl">
                <button
                  type="submit"
                  disabled={last4.length !== 4 || cvv.length !== 3}
                  className={
                    'w-full h-14 rounded-xl font-h3 text-h3 shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ' +
                    (last4.length === 4 && cvv.length === 3
                      ? 'bg-primary-container text-white hover:brightness-110'
                      : 'bg-surface-container-highest text-outline cursor-not-allowed')
                  }
                >
                  Verify card
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </form>
            <div className="bg-surface-container-low rounded-xl p-md flex items-start gap-md">
              <div className="bg-secondary-container/20 p-2 rounded-lg">
                <span
                  className="material-symbols-outlined text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  security
                </span>
              </div>
              <div>
                <h4 className="font-label-md text-label-md text-primary-container">
                  Encrypted &amp; secure
                </h4>
                <p className="text-body-sm text-on-surface-variant">
                  Your card details are protected with industry-standard bank-grade encryption.
                </p>
              </div>
            </div>
          </section>
        </main>
      )}

      {step === 'pin' && (
        <main className="flex-grow pt-24 pb-12 px-margin max-w-7xl mx-auto w-full flex flex-col items-center">
          <div className="w-full max-w-md flex flex-col items-center">
            {/* Context card */}
            <div className="mb-xl p-md bg-white rounded-xl shadow-md border border-slate-100 flex items-center gap-md w-full">
              <div className="w-12 h-12 bg-secondary-container/20 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary">credit_card</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-label-md text-label-md text-slate-500 uppercase tracking-widest">
                  Physical card activated
                </p>
                <p className="font-financial-data text-financial-data text-primary truncate">
                  {card.brandName} {card.maskedPan.slice(-7)}
                </p>
              </div>
              <span
                className="material-symbols-outlined text-secondary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>

            <div className="text-center mb-xl">
              <h2 className="font-h2 text-h2 text-primary mb-sm">
                {pinStage === 'enter' ? 'Create your secret PIN' : 'Confirm your PIN'}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">
                {pinStage === 'enter'
                  ? 'Enter a 4-digit PIN to secure your new card and authorize payments.'
                  : 'Re-enter your PIN to confirm.'}
              </p>
            </div>

            <div className="flex gap-lg mb-2xl">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={
                    'w-4 h-4 rounded-full border-2 transition-all ' +
                    (i < currentPin.length
                      ? 'bg-primary border-primary'
                      : 'border-[#E2E8F0] bg-transparent')
                  }
                />
              ))}
            </div>

            {pinError && (
              <p className="mb-md text-body-sm text-error text-center">{pinError}</p>
            )}

            <div className="grid grid-cols-3 gap-md w-full mb-xl">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => pressDigit(d)}
                  className="h-16 rounded-xl bg-white text-primary font-h2 text-h2 shadow-sm border border-slate-100 hover:bg-slate-50 active:scale-90 transition-all"
                >
                  {d}
                </button>
              ))}
              <div className="h-16" />
              <button
                type="button"
                onClick={() => pressDigit('0')}
                className="h-16 rounded-xl bg-white text-primary font-h2 text-h2 shadow-sm border border-slate-100 hover:bg-slate-50 active:scale-90 transition-all"
              >
                0
              </button>
              <button
                type="button"
                onClick={backspace}
                className="h-16 flex items-center justify-center rounded-xl bg-white text-primary shadow-sm border border-slate-100 hover:bg-slate-50 active:scale-90 transition-all"
                aria-label="Backspace"
              >
                <span className="material-symbols-outlined">backspace</span>
              </button>
            </div>

            <div className="w-full bg-secondary-container/10 border border-secondary-container/20 p-md rounded-xl">
              <div className="flex items-start gap-md">
                <span
                  className="material-symbols-outlined text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  security
                </span>
                <div>
                  <h4 className="font-label-md text-label-md text-on-secondary-container mb-xs">
                    Security tip
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Avoid obvious sequences like 1234 or your birth date to keep your funds safe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {step === 'success' && (
        <main className="flex-grow pt-24 pb-24 flex flex-col items-center justify-center px-gutter">
          <div className="max-w-[440px] w-full flex flex-col items-center text-center">
            <div className="mb-8 relative">
              <div className="w-24 h-24 bg-secondary-container rounded-full flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-on-secondary-container"
                  style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
                >
                  check_circle
                </span>
              </div>
              <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md">
                <span
                  className="material-symbols-outlined text-secondary"
                  style={{ fontSize: 16 }}
                >
                  stars
                </span>
              </div>
            </div>

            <h2 className="font-h1 text-h1 text-primary-container mb-2">Card activated</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-12">
              Your {card.brandName} is now active and ready for all your financial needs.
            </p>

            {/* Activated card visual */}
            <div
              className="relative w-full aspect-[1.586/1] rounded-2xl overflow-hidden shadow-[0_20px_48px_rgba(10,37,64,0.15)] mb-12"
              style={{ background: 'linear-gradient(135deg, #0a2540 0%, #000f22 100%)' }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(85, 252, 218, 0.12) 0%, transparent 60%)',
                }}
              />
              <div className="relative h-full p-8 flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-10 bg-gradient-to-br from-amber-200 to-amber-500 rounded-md opacity-90" />
                  <div className="flex items-center gap-2">
                    <span className="font-label-md text-label-md tracking-widest text-secondary-fixed">
                      ACTIVE
                    </span>
                    <span
                      className="material-symbols-outlined text-secondary-fixed"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      contactless
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-financial-data text-xl tracking-[0.2em] mb-4">
                    {card.maskedPan}
                  </p>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] uppercase font-label-md text-white/60 mb-1">
                        Card holder
                      </p>
                      <p className="font-body-md font-semibold tracking-wide">{card.holder}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-label-md text-white/60 mb-1">
                        Valid thru
                      </p>
                      <p className="font-body-md font-semibold">{card.expiry}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full mb-12">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary-container/30 flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-secondary"
                    style={{ fontSize: 18 }}
                  >
                    payments
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-label-md text-label-md text-primary-container">Tap to Pay</p>
                  <p className="text-[10px] text-on-surface-variant">Enabled</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary-container/30 flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-secondary"
                    style={{ fontSize: 18 }}
                  >
                    shield
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-label-md text-label-md text-primary-container">Fraud alert</p>
                  <p className="text-[10px] text-on-surface-variant">Active</p>
                </div>
              </div>
            </div>

            <div className="w-full space-y-4">
              <button
                onClick={() => onActivated(pin)}
                className="w-full bg-primary-container text-white py-4 px-8 rounded-xl font-body-md font-bold shadow-lg hover:brightness-110 active:scale-[0.98] transition-all"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => onActivated(pin)}
                className="w-full bg-transparent text-primary-container py-4 px-8 rounded-xl font-body-md font-semibold hover:bg-slate-50 active:scale-[0.98] transition-all"
              >
                Card Settings
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
