'use client';

interface CloseAccountConfirmProps {
  open: boolean;
  ownerName: string;
  onCancel: () => void;
  onContinue: () => void;
}

export default function CloseAccountConfirm({
  open,
  ownerName,
  onCancel,
  onContinue,
}: CloseAccountConfirmProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-primary-container/40 backdrop-blur-sm z-60 flex items-center justify-center p-md"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm account closure"
    >
      <div className="bg-white w-full max-w-md rounded-2xl p-xl shadow-[0_20px_48px_rgba(10,37,64,0.2)] relative">
        <div className="w-16 h-16 rounded-full bg-error-container flex items-center justify-center mx-auto mb-md">
          <span
            className="material-symbols-outlined text-error"
            style={{ fontSize: 28, fontVariationSettings: "'FILL' 1" }}
          >
            warning
          </span>
        </div>

        <h3 className="font-h2 text-h2 text-primary text-center mb-sm">
          Close your account?
        </h3>
        <p className="font-body-md text-body-md text-on-surface-variant text-center mb-lg">
          {ownerName}, this will permanently delete your Bankist account, all transaction
          history, and linked services. This action cannot be undone.
        </p>

        <ul className="bg-error-container/20 rounded-xl p-md mb-lg space-y-sm">
          <li className="flex items-start gap-sm text-body-sm text-on-error-container">
            <span className="material-symbols-outlined text-error" style={{ fontSize: 18 }}>
              close
            </span>
            Your balance will no longer be accessible from this app.
          </li>
          <li className="flex items-start gap-sm text-body-sm text-on-error-container">
            <span className="material-symbols-outlined text-error" style={{ fontSize: 18 }}>
              close
            </span>
            All active loans and scheduled transfers will be cancelled.
          </li>
          <li className="flex items-start gap-sm text-body-sm text-on-error-container">
            <span className="material-symbols-outlined text-error" style={{ fontSize: 18 }}>
              close
            </span>
            This cannot be undone.
          </li>
        </ul>

        <div className="flex flex-col sm:flex-row gap-md">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-3 rounded-xl border-[1.5px] border-slate-200 text-primary font-h3 text-h3 hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 px-6 py-3 rounded-xl bg-error text-white font-h3 text-h3 active:scale-95 transition-all shadow-md"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
