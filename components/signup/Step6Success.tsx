'use client';

import type { SignupData } from './types';

interface Step6SuccessProps {
  data: SignupData;
  username: string;
  onGoToLogin: () => void;
}

const accountTypeLabel: Record<SignupData['accountType'], string> = {
  'premium-savings': 'Premium Savings',
  checking: 'Checking',
  savings: 'Savings',
};

export default function Step6Success({ data, username, onGoToLogin }: Step6SuccessProps) {
  const fullName =
    [data.firstName, data.lastName].filter(Boolean).join(' ') || 'New member';

  return (
    <div className="w-full max-w-lg">
      {/* Progress (complete) */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 6 of 6
          </span>
          <span className="font-medium uppercase tracking-widest text-[#06b6d4]">
            Complete
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4]" />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl shadow-2xl shadow-black/40 md:p-10">
        <div className="text-center">
          {/* Animated check circle */}
          <div className="relative mx-auto mb-6 h-24 w-24">
            <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-br from-[#7c3aed]/40 to-[#06b6d4]/40 blur-2xl" />
            <div className="relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed]/30 to-[#06b6d4]/30 ring-1 ring-white/10">
              <span
                className="material-symbols-outlined text-[#06b6d4]"
                style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Account{' '}
            <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">
              created
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/50">
            Welcome to Bankist. Your account is active and ready to use.
          </p>

          <div className="my-6 grid grid-cols-1 gap-3 text-left md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="mb-1 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 14 }}>
                  person
                </span>
                <span className="text-xs font-medium uppercase tracking-widest text-white/50">
                  Name
                </span>
              </div>
              <p className="truncate text-base font-semibold text-white">{fullName}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="mb-1 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 14 }}>
                  account_balance_wallet
                </span>
                <span className="text-xs font-medium uppercase tracking-widest text-white/50">
                  Account type
                </span>
              </div>
              <p className="truncate text-base font-semibold text-white">
                {accountTypeLabel[data.accountType]}
              </p>
            </div>
          </div>

          <div className="mb-6 rounded-2xl border border-[#a78bfa]/20 bg-gradient-to-br from-[#7c3aed]/10 to-[#06b6d4]/10 p-4 text-left">
            <p className="mb-1 text-xs font-medium uppercase tracking-widest text-white/50">
              Your username
            </p>
            <p className="text-lg font-bold text-white">{username}</p>
            <p className="mt-1 text-xs text-white/50">
              Use this with the PIN you just set to sign back in.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToLogin}
            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Continue to your dashboard
              <span className="material-symbols-outlined transition group-hover:translate-x-1" style={{ fontSize: 20 }}>
                arrow_forward
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
