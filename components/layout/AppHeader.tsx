'use client';

import { useState } from 'react';
import { ArrowLeftRight, Bell, HelpCircle, Search } from 'lucide-react';
import type { NavTarget } from './AppNav';

const STROKE = 1.75;

/**
 * Top bar used on main screens.
 * Phones: initials, title, notifications bell.
 * Desktop (lg): search, "Move money", bell, help and initials. Needs
 * `onNavigate`; without it the phone bar is used at every size.
 */
export default function AppHeader({
  ownerName,
  onBell,
  wide = false,
  title = 'Bankist',
  left,
  actions,
  onNavigate,
  searchPlaceholder = 'Search transactions, merchants…',
}: {
  ownerName: string;
  /** Text next to the initials. Defaults to "Bankist". */
  title?: string;
  onBell: () => void;
  /** Use the wider desktop width (for list pages). */
  wide?: boolean;
  /** Replaces the initials and title on phones (e.g. a greeting). */
  left?: React.ReactNode;
  /** Extra buttons before the bell (e.g. hide amounts). */
  actions?: React.ReactNode;
  onNavigate?: (target: NavTarget) => void;
  searchPlaceholder?: string;
}) {
  const [query, setQuery] = useState('');
  const initials = ownerName
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const desktop = !!onNavigate;

  const bell = (
    <button
      type="button"
      aria-label="Notifications"
      onClick={onBell}
      className="flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
    >
      <Bell size={22} strokeWidth={STROKE} />
    </button>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
      {/* Phone bar */}
      <div
        className={`mx-auto flex max-w-[28rem] items-center justify-between px-4 py-2 ${
          desktop ? 'lg:hidden' : wide ? 'lg:max-w-[48rem]' : 'lg:max-w-[40rem]'
        }`}
      >
        {left ?? (
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-fixed text-label-lg text-on-secondary-fixed">
              {initials}
            </span>
            <span className="font-heading text-headline-sm text-ink">{title}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          {actions}
          {bell}
        </div>
      </div>

      {/* Desktop bar */}
      {desktop && (
        <div className="hidden h-[72px] items-center gap-4 px-8 lg:flex">
          <form
            role="search"
            onSubmit={e => {
              e.preventDefault();
              const q = query.trim();
              if (q) onNavigate(`search:${q}`);
            }}
            className="relative w-full max-w-xl"
          >
            <Search size={20} strokeWidth={STROKE} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search"
              className="min-h-[48px] w-full rounded-lg border border-line bg-surface-container-low pl-12 pr-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:bg-card focus:ring-2 focus:ring-teal/20"
            />
          </form>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('transfer')}
              className="mr-2 flex min-h-[48px] items-center gap-2 rounded-full bg-saffron px-6 text-label-lg text-ink outline-none transition hover:bg-saffron-deep active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
            >
              <ArrowLeftRight size={20} strokeWidth={STROKE} />
              Move money
            </button>
            {actions}
            {bell}
            <button
              type="button"
              aria-label="Help and support"
              onClick={() => onNavigate('support')}
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
            >
              <HelpCircle size={22} strokeWidth={STROKE} />
            </button>
            <button
              type="button"
              aria-label="Your profile"
              onClick={() => onNavigate('profile')}
              className="ml-1 flex h-11 w-11 items-center justify-center rounded-full bg-petrol text-label-lg text-white outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
            >
              {initials}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
