'use client';

import { ChevronRight, type LucideIcon } from 'lucide-react';

const STROKE = 1.75;

/** A titled card of rows, as on the More and Security screens. */
export function Group({
  title,
  id,
  children,
  delay = 0,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <section id={id} aria-label={title} className="tw-enter scroll-mt-20" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="mb-2 px-1 text-label-md text-ink-muted">{title}</h2>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">{children}</ul>
    </section>
  );
}

/** A row that opens something: icon, label, optional value or badge, chevron. */
export function Row({
  icon: Icon,
  label,
  hint,
  value,
  badge,
  onClick,
}: {
  icon?: LucideIcon;
  label: string;
  /** Second line under the label. */
  hint?: string;
  /** Muted text before the chevron, e.g. "SMS & App". */
  value?: string;
  /** Pill before the chevron, e.g. "Earn ₦2,500". */
  badge?: { text: string; tone: 'saffron' | 'neutral' };
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-[60px] w-full items-center gap-4 px-4 py-3 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal active:bg-surface-container"
      >
        {Icon && <Icon size={22} strokeWidth={STROKE} className="shrink-0 text-teal" />}
        <span className="min-w-0 flex-1">
          <span className="block text-body-lg text-ink">{label}</span>
          {hint && <span className="block text-body-sm text-ink-muted">{hint}</span>}
        </span>
        {value && <span className="shrink-0 text-body-md text-ink-muted">{value}</span>}
        {badge && (
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-label-sm ${
              badge.tone === 'saffron' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-surface-container text-ink'
            }`}
          >
            {badge.text}
          </span>
        )}
        <ChevronRight size={20} strokeWidth={STROKE} className="shrink-0 text-ink-muted" />
      </button>
    </li>
  );
}

/** A row with an on/off switch. The whole row is the control. */
export function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex min-h-[60px] w-full items-center gap-4 px-4 py-3 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-body-lg text-ink">{label}</span>
          {hint && <span className="block text-body-sm text-ink-muted">{hint}</span>}
        </span>
        <span
          aria-hidden
          className={`relative h-8 w-[52px] shrink-0 rounded-full border-2 transition-colors duration-200 ${
            checked ? 'border-teal bg-teal' : 'border-line bg-surface-container-high'
          }`}
        >
          <span
            className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
              checked ? 'translate-x-[22px]' : 'translate-x-0.5'
            }`}
          />
        </span>
      </button>
    </li>
  );
}
