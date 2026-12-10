'use client';

import { useState } from 'react';
import type { Card } from '@/lib/types';

interface CardDetailsModalProps {
  open: boolean;
  card: Card | null;
  onClose: () => void;
  onNotification: (msg: string) => void;
}

export default function CardDetailsModal({
  open,
  card,
  onClose,
  onNotification,
}: CardDetailsModalProps) {
  const [revealed, setRevealed] = useState(false);

  if (!open || !card) return null;

  const copy = (label: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    onNotification(`${label} copied`);
  };

  return (
    <div
      className="fixed inset-0 bg-primary-container/40 backdrop-blur-sm z-60 flex items-center justify-center p-md"
      role="dialog"
      aria-modal="true"
      aria-label="Card details"
    >
      <div className="bg-white w-full max-w-md rounded-2xl p-xl shadow-[0_20px_48px_rgba(10,37,64,0.2)] relative">
        <button
          type="button"
          onClick={() => {
            setRevealed(false);
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-container-low transition-colors"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-on-surface-variant">close</span>
        </button>

        <div className="text-center mb-lg">
          <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center mx-auto mb-md">
            <span
              className="material-symbols-outlined text-on-secondary-container"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              credit_card
            </span>
          </div>
          <h3 className="font-h2 text-h2 text-primary">{card.brandName}</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
            Keep these details private.
          </p>
        </div>

        <div className="space-y-md">
          <div className="p-md bg-surface-container-low rounded-xl">
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-2">
              Card number
            </p>
            <div className="flex items-center justify-between gap-2">
              <p className="font-financial-data text-financial-data tracking-[0.2em] text-primary break-all">
                {revealed ? card.fullPan : card.maskedPan}
              </p>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setRevealed(v => !v)}
                  className="p-2 rounded-lg hover:bg-surface-container transition-colors"
                  aria-label={revealed ? 'Hide card number' : 'Show card number'}
                >
                  <span className="material-symbols-outlined text-secondary">
                    {revealed ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => copy('Card number', card.fullPan)}
                  className="p-2 rounded-lg hover:bg-surface-container transition-colors"
                  aria-label="Copy card number"
                >
                  <span className="material-symbols-outlined text-secondary">content_copy</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-md">
            <div className="p-md bg-surface-container-low rounded-xl">
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-2">
                Expires
              </p>
              <p className="font-financial-data text-financial-data text-primary">
                {card.expiry}
              </p>
            </div>
            <div className="p-md bg-surface-container-low rounded-xl">
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-2">
                CVV
              </p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-financial-data text-financial-data text-primary">
                  {revealed ? card.cvv : '•••'}
                </p>
                <button
                  type="button"
                  onClick={() => copy('CVV', card.cvv)}
                  className="p-1 rounded-lg hover:bg-surface-container transition-colors"
                  aria-label="Copy CVV"
                >
                  <span
                    className="material-symbols-outlined text-secondary"
                    style={{ fontSize: 18 }}
                  >
                    content_copy
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-md bg-surface-container-low rounded-xl">
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-2">
              Card holder
            </p>
            <p className="font-financial-data text-financial-data text-primary">
              {card.holder}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setRevealed(false);
            onClose();
          }}
          className="w-full mt-lg py-3 bg-primary-container text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          Done
        </button>
      </div>
    </div>
  );
}
