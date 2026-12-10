'use client';

import { useState } from 'react';
import type { MonthlyTrendPoint } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface MonthlyTrendCardProps {
  trend: MonthlyTrendPoint[];
}

type Range = '1M' | '6M' | '1Y';

export default function MonthlyTrendCard({ trend }: MonthlyTrendCardProps) {
  const [range, setRange] = useState<Range>('6M');

  const current = trend[trend.length - 1]?.amount ?? 0;
  const previous = trend[trend.length - 2]?.amount ?? 0;
  const deltaPct = previous > 0 ? ((current - previous) / previous) * 100 : 0;

  const max = Math.max(...trend.map(p => p.amount));
  const min = Math.min(...trend.map(p => p.amount));
  const range01 = max - min || 1;
  const w = 1000;
  const h = 200;
  const padY = 20;
  const points = trend.map((p, i) => {
    const x = (i / (trend.length - 1)) * w;
    const normalized = (p.amount - min) / range01;
    const y = h - padY - normalized * (h - padY * 2);
    return { x, y };
  });

  // build a smooth cubic path
  const linePath = points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L${w},${h} L0,${h} Z`;

  return (
    <section className="bg-white rounded-xl p-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-xl gap-md">
        <div>
          <p className="text-label-md font-label-md text-outline uppercase tracking-wider mb-xs">
            Monthly Spending
          </p>
          <div className="flex items-baseline gap-3">
            <h2 className="text-display font-display text-primary">{formatEUR(current)}</h2>
            <span
              className={
                'flex items-center bg-secondary-container/20 px-2 py-0.5 rounded text-body-sm font-semibold ' +
                (deltaPct >= 0 ? 'text-on-secondary-container' : 'text-error')
              }
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                {deltaPct >= 0 ? 'trending_up' : 'trending_down'}
              </span>
              {Math.abs(deltaPct).toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {(['1M', '6M', '1Y'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={
                r === range
                  ? 'px-4 py-2 rounded-lg bg-primary text-white font-label-md text-label-md shadow-sm'
                  : 'px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-variant transition-colors'
              }
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-64 w-full overflow-hidden">
        <svg
          className="w-full h-full"
          preserveAspectRatio="none"
          viewBox={`0 0 ${w} ${h}`}
        >
          <defs>
            <linearGradient id="trendGradient" x1="0%" x2="0%" y1="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#55fcda', stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: '#55fcda', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#trendGradient)" />
          <path
            d={linePath}
            fill="none"
            stroke="#27dfbe"
            strokeLinecap="round"
            strokeWidth="3"
          />
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={4} fill="#000f22" />
          ))}
        </svg>
        <div className="absolute bottom-0 left-0 w-full flex justify-between px-2 text-label-md text-outline">
          {trend.map(p => (
            <span key={p.month}>{p.month}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
