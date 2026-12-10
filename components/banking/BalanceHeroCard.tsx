'use client';

import { useState } from 'react';
import { formatEUR } from '@/lib/format';

interface BalanceHeroCardProps {
  balance: number;
  income: number;
  outcome: number;
  interest: number;
}

export default function BalanceHeroCard({
  balance,
  income,
  outcome,
  interest,
}: BalanceHeroCardProps) {
  const [hidden, setHidden] = useState(false);
  const display = (n: number) => (hidden ? '€••••' : formatEUR(n));

  return (
    <section>
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1a3e] via-[#2a1a5e] to-[#1a1a3e] p-8 shadow-2xl shadow-[#7c3aed]/20">
        {/* Inner gradient accents */}
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#7c3aed] to-transparent opacity-40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-gradient-to-tr from-[#06b6d4] to-transparent opacity-30 blur-3xl" />

        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/50">
              Total Balance
            </p>
            <button
              type="button"
              onClick={() => setHidden(h => !h)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label={hidden ? 'Show balance' : 'Hide balance'}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                {hidden ? 'visibility' : 'visibility_off'}
              </span>
            </button>
          </div>

          <h2 className="mt-3 bg-gradient-to-r from-white to-white/70 bg-clip-text text-5xl font-bold tracking-tight text-transparent md:text-6xl">
            {display(balance)}
          </h2>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <Stat
              icon="arrow_downward"
              iconColor="text-emerald-300"
              iconBg="bg-emerald-500/10"
              label="In"
              value={display(income)}
              valueColor="text-emerald-300"
            />
            <Stat
              icon="arrow_upward"
              iconColor="text-rose-300"
              iconBg="bg-rose-500/10"
              label="Out"
              value={display(outcome)}
              valueColor="text-rose-300"
            />
            <Stat
              icon="trending_up"
              iconColor="text-cyan-300"
              iconBg="bg-cyan-500/10"
              label="Interest"
              value={display(interest)}
              valueColor="text-cyan-300"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  icon,
  iconColor,
  iconBg,
  label,
  value,
  valueColor,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string;
  valueColor: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <span className={`flex h-5 w-5 items-center justify-center rounded-full ${iconBg}`}>
          <span className={`material-symbols-outlined ${iconColor}`} style={{ fontSize: 12 }}>
            {icon}
          </span>
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
          {label}
        </span>
      </div>
      <p className={`text-base font-semibold ${valueColor}`}>{value}</p>
    </div>
  );
}
