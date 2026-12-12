'use client';

import { Bell } from 'lucide-react';

/** Top bar used on main screens: initials, "Bankist", notifications bell. */
export default function AppHeader({
  ownerName,
  onBell,
  wide = false,
  title = 'Bankist',
}: {
  ownerName: string;
  /** Text next to the initials. Defaults to "Bankist". */
  title?: string;
  onBell: () => void;
  /** Use the wider desktop width (for list pages). */
  wide?: boolean;
}) {
  const initials = ownerName
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
      <div className={`mx-auto flex max-w-[28rem] items-center justify-between px-4 py-2 ${wide ? 'lg:max-w-[48rem]' : 'lg:max-w-[40rem]'}`}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-fixed text-label-lg text-on-secondary-fixed">
            {initials}
          </span>
          <span className="font-heading text-headline-sm text-ink">{title}</span>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          onClick={onBell}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-teal"
        >
          <Bell size={22} strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
