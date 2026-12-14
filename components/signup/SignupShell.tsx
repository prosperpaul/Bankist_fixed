'use client';

import type { ReactNode } from 'react';
import { ArrowLeft, HelpCircle, Waves } from 'lucide-react';

const STROKE = 1.75;

/** Frame for the "open an account" steps: back, logo, help, progress bar. */
export default function SignupShell({
  step,
  total,
  onBack,
  onHelp,
  children,
}: {
  /** Current step (1-based); 0 hides the progress bar. */
  step: number;
  total: number;
  onBack?: () => void;
  onHelp: () => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[40rem] items-center gap-2 px-4">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
            >
              <ArrowLeft size={22} strokeWidth={STROKE} />
            </button>
          ) : (
            <span className="w-11" />
          )}
          <div className="flex flex-1 items-center justify-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-petrol text-white">
              <Waves size={18} strokeWidth={STROKE} />
            </span>
            <span className="font-heading text-headline-sm">Bankist</span>
          </div>
          <button
            type="button"
            onClick={onHelp}
            aria-label="Help"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
          >
            <HelpCircle size={22} strokeWidth={STROKE} />
          </button>
        </div>
        {step > 0 && (
          <div
            className="h-1 bg-surface-container"
            role="progressbar"
            aria-label="Progress"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={step}
            aria-valuetext={`Step ${step} of ${total}`}
          >
            <div className="h-full rounded-r-full bg-saffron transition-[width] duration-500 ease-out" style={{ width: `${(step / total) * 100}%` }} />
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[28rem] px-4 pb-16 pt-8">{children}</main>
    </div>
  );
}
