'use client';

import type { ReactNode } from 'react';

interface SignupShellProps {
  onBack: () => void;
  children: ReactNode;
}

export default function SignupShell({ onBack, children }: SignupShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0a1f] text-white">
      {/* Background ambient blobs — same vibe as login */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-[#7c3aed] opacity-25 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-[32rem] w-[32rem] rounded-full bg-[#06b6d4] opacity-15 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-[24rem] w-[24rem] rounded-full bg-[#ec4899] opacity-15 blur-3xl" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-6 md:px-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 backdrop-blur transition hover:border-white/20 hover:bg-white/10"
            aria-label="Back"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
              arrow_back
            </span>
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#a78bfa] to-[#06b6d4]">
              <span className="material-symbols-outlined text-white" style={{ fontSize: 16 }}>
                account_balance
              </span>
            </div>
            <span className="text-base font-bold tracking-tight">Bankist</span>
          </div>
        </div>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 backdrop-blur transition hover:border-white/20 hover:bg-white/10 hover:text-white"
          aria-label="Help"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
            help_outline
          </span>
        </button>
      </header>

      <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center px-6 pb-12">
        {children}
      </main>
    </div>
  );
}
