'use client';

import { useEffect, useState } from 'react';

interface PinPadOverlayProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  expectedPin: number;
  onCancel: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
}

export default function PinPadOverlay({
  open,
  title = 'Enter Security PIN',
  subtitle,
  expectedPin,
  onCancel,
  onSuccess,
  onError,
}: PinPadOverlayProps) {
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (open) setPin('');
  }, [open]);

  useEffect(() => {
    if (pin.length !== 4) return;
    if (Number(pin) === expectedPin) {
      onSuccess();
    } else {
      onError('Incorrect PIN. Please try again.');
      setPin('');
    }
  }, [pin, expectedPin, onSuccess, onError]);

  if (!open) return null;

  const pressDigit = (d: string) => {
    setPin(prev => (prev.length < 4 ? prev + d : prev));
  };

  const backspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const dots = [0, 1, 2, 3];

  return (
    <div
      className="fixed inset-0 bg-primary-container/40 backdrop-blur-sm z-60 flex items-center justify-center p-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white w-full max-w-sm rounded-2xl p-xl shadow-[0_20px_48px_rgba(10,37,64,0.2)] relative">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-container-low transition-colors"
          aria-label="Cancel"
        >
          <span className="material-symbols-outlined text-on-surface-variant">close</span>
        </button>

        <div className="text-center mb-xl">
          <div className="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-md">
            <span
              className="material-symbols-outlined text-primary"
              style={{ fontSize: 28, fontVariationSettings: "'FILL' 1" }}
            >
              lock
            </span>
          </div>
          <h3 className="font-h2 text-h2 text-primary">{title}</h3>
          {subtitle && (
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex justify-center gap-4 mb-2xl">
          {dots.map(i => (
            <div
              key={i}
              className={
                'w-4 h-4 rounded-full transition-colors ' +
                (i < pin.length ? 'bg-primary' : 'bg-surface-container-highest')
              }
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-md">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <button
              key={d}
              type="button"
              onClick={() => pressDigit(d)}
              className="h-16 rounded-xl font-h2 text-h2 text-primary hover:bg-surface-container transition-colors active:scale-95 duration-100"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="h-16 rounded-xl font-h2 text-h2 text-primary hover:bg-surface-container transition-colors active:scale-95 duration-100"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            className="h-16 rounded-xl font-h2 text-primary flex items-center justify-center hover:bg-surface-container transition-colors active:scale-95 duration-100"
            aria-label="Backspace"
          >
            <span className="material-symbols-outlined">backspace</span>
          </button>
        </div>
      </div>
    </div>
  );
}
