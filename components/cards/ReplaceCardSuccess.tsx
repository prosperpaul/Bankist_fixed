'use client';

interface ReplaceCardSuccessProps {
  open: boolean;
  maskedPan: string;
  onClose: () => void;
  onViewTracking: () => void;
}

export default function ReplaceCardSuccess({
  open,
  maskedPan,
  onClose,
  onViewTracking,
}: ReplaceCardSuccessProps) {
  if (!open) return null;

  const newMasked = maskedPan.replace(/\d{4}$/, '9120');

  return (
    <div
      className="fixed inset-0 bg-primary-container/40 backdrop-blur-sm z-60 flex items-center justify-center p-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-[0_20px_48px_rgba(10,37,64,0.2)] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-container-low transition-colors z-10"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-on-surface-variant">close</span>
        </button>

        <div className="px-xl pt-xl pb-lg flex flex-col items-center text-center">
          <div className="relative mb-xl">
            <div className="absolute inset-0 bg-secondary-container opacity-20 blur-3xl rounded-full scale-150" />
            <div className="relative bg-white rounded-full p-lg shadow-xl flex items-center justify-center border-4 border-secondary-fixed">
              <span
                className="material-symbols-outlined text-secondary"
                style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
          </div>

          <h2 className="font-h1 text-h1 text-primary-container mb-sm">
            Replacement ordered
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-xs mx-auto mb-xl">
            Your new virtual card is ready for use, and your physical card has been shipped.
          </p>

          <div className="w-full bg-surface-container-low rounded-xl p-md border border-outline-variant/30 space-y-md text-left">
            <div className="flex items-start gap-md">
              <div className="bg-secondary-fixed/20 p-sm rounded-lg">
                <span className="material-symbols-outlined text-secondary">
                  local_shipping
                </span>
              </div>
              <div className="flex-1">
                <p className="font-label-md text-label-md text-secondary uppercase tracking-widest mb-xs">
                  Estimated delivery
                </p>
                <p className="font-h3 text-h3 text-primary">3–5 business days</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
                  Sent via standard express shipping with tracking.
                </p>
              </div>
            </div>
            <div className="h-px bg-outline-variant/20 w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-sm">
                <span
                  className="material-symbols-outlined text-on-surface-variant"
                  style={{ fontSize: 18 }}
                >
                  home
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Residential address
                </span>
              </div>
              <span className="font-label-md text-label-md text-primary">
                • • • • {maskedPan.slice(-4)}
              </span>
            </div>
          </div>

          {/* Decorative card */}
          <div
            className="mt-xl w-full relative h-48 rounded-xl overflow-hidden shadow-lg transform -rotate-2"
            style={{
              background:
                'linear-gradient(135deg, #0a2540 0%, #000f22 50%, #0f172a 100%)',
            }}
          >
            <div className="absolute top-4 right-4">
              <span className="material-symbols-outlined text-white/40">contactless</span>
            </div>
            <div className="absolute bottom-4 left-6 right-6 space-y-xs">
              <div className="w-12 h-8 bg-tertiary-fixed-dim/20 rounded-md border border-white/10" />
              <p className="font-financial-data text-financial-data text-white/90 tracking-[0.2em] pt-md">
                {newMasked}
              </p>
              <div className="flex justify-between w-full pr-12 pt-xs">
                <p className="font-label-md text-label-md text-white/50 uppercase text-[10px]">
                  New card · coming soon
                </p>
                <p className="font-label-md text-label-md text-white/50 uppercase text-[10px]">
                  Exp 09/30
                </p>
              </div>
            </div>
            <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
          </div>
        </div>

        <div className="px-xl pb-xl pt-sm">
          <button
            onClick={onClose}
            className="w-full bg-primary-container text-white font-h3 text-h3 py-md rounded-xl shadow-lg active:scale-95 transition-transform duration-200"
          >
            Done
          </button>
          <button
            onClick={onViewTracking}
            className="w-full mt-md bg-transparent text-primary-container font-label-md text-label-md py-sm hover:underline decoration-secondary-fixed decoration-2 underline-offset-4"
          >
            View tracking details
          </button>
        </div>
      </div>
    </div>
  );
}
