'use client';

import { useState } from 'react';

interface Step5PinProps {
  onBack: () => void;
  onContinue: (pin: string) => void;
}

const PIN_LEN = 4;

export default function Step5Pin({ onBack, onContinue }: Step5PinProps) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [stage, setStage] = useState<'enter' | 'confirm'>('enter');
  const [error, setError] = useState<string | null>(null);

  const current = stage === 'enter' ? pin : confirmPin;
  const setCurrent = stage === 'enter' ? setPin : setConfirmPin;

  const press = (digit: string) => {
    setError(null);
    if (current.length >= PIN_LEN) return;
    const next = current + digit;
    setCurrent(next);
    if (next.length === PIN_LEN) {
      if (stage === 'enter') {
        setTimeout(() => setStage('confirm'), 120);
      } else {
        setTimeout(() => {
          if (next === pin) {
            onContinue(next);
          } else {
            setError("PINs don't match. Try again.");
            setPin('');
            setConfirmPin('');
            setStage('enter');
          }
        }, 120);
      }
    }
  };

  const backspace = () => {
    setError(null);
    setCurrent(current.slice(0, -1));
  };

  const dots = [0, 1, 2, 3];

  return (
    <div className="w-full max-w-md">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 5 of 6
          </span>
          <span className="text-white/40">83%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] transition-all duration-500 ease-out"
            style={{ width: '83%' }}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl shadow-2xl shadow-black/40 md:p-10">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed]/30 to-[#06b6d4]/30">
            <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 26 }}>
              lock_open
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {stage === 'enter' ? 'Set your ' : 'Confirm your '}
            <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">
              PIN
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/50">
            {stage === 'enter'
              ? 'Choose a 4-digit PIN to authorize transactions.'
              : 'Re-enter your PIN to confirm.'}
          </p>

          {/* Dots */}
          <div className="my-8 flex justify-center gap-5">
            {dots.map(i => (
              <div
                key={i}
                className={
                  'h-4 w-4 rounded-full border-2 transition-all ' +
                  (i < current.length
                    ? 'border-[#a78bfa] bg-[#a78bfa]'
                    : 'border-white/20 bg-transparent')
                }
              />
            ))}
          </div>
          <p className={'mb-6 text-xs ' + (error ? 'text-red-400' : 'text-white/40')}>
            {error ?? 'Enter 4 digits'}
          </p>

          {/* Keypad */}
          <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
              <button
                key={d}
                type="button"
                onClick={() => press(d)}
                className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-2xl font-semibold text-white transition hover:border-white/20 hover:bg-white/[0.06] active:scale-95"
              >
                {d}
              </button>
            ))}
            <div className="aspect-square" />
            <button
              type="button"
              onClick={() => press('0')}
              className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-2xl font-semibold text-white transition hover:border-white/20 hover:bg-white/[0.06] active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={backspace}
              className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-white/70 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white active:scale-95"
              aria-label="Backspace"
            >
              <span className="material-symbols-outlined">backspace</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (stage === 'confirm') {
                setConfirmPin('');
                setStage('enter');
                setPin('');
                setError(null);
              } else {
                onBack();
              }
            }}
            className="mt-8 w-full rounded-2xl border border-white/10 bg-white/[0.03] py-3 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
          >
            {stage === 'confirm' ? 'Start over' : 'Back'}
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3.5">
        <span className="material-symbols-outlined mt-0.5 text-[#a78bfa]" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>
          shield
        </span>
        <p className="text-xs leading-relaxed text-white/50">
          Avoid obvious PINs like 1234 or your birth year. Bankist will never ask for your PIN via email or phone.
        </p>
      </div>
    </div>
  );
}
