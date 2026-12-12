'use client';

import { ArrowLeftRight, BarChart3, CreditCard, Home, MoreHorizontal, type LucideIcon } from 'lucide-react';

// The Tidewater bottom bar, shared by every main screen.

export type NavTarget =
  | 'home'
  | 'cards'
  | 'transfer'
  | 'analytics'
  | 'more'
  | 'loans'
  | 'goals'
  | 'investments'
  | 'rewards'
  | 'support'
  | 'security'
  | 'preferences'
  | 'profile'
  | 'linked-accounts'
  | 'notification-settings'
  | 'limits'
  | 'privacy'
  | 'logout';

const STROKE = 1.75;

export default function AppNav({
  active,
  onNavigate,
}: {
  active: 'home' | 'cards' | 'transfer' | 'analytics' | 'more' | null;
  /** Seconds until automatic sign-out (shown on the More page). */
  timer?: number;
  onNavigate: (target: NavTarget) => void;
}) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-[28rem] items-end justify-around px-2 pb-2 pt-1">
        <NavItem label="Home" icon={Home} active={active === 'home'} onClick={() => onNavigate('home')} />
        <NavItem label="Cards" icon={CreditCard} active={active === 'cards'} onClick={() => onNavigate('cards')} />
        <button
          type="button"
          onClick={() => onNavigate('transfer')}
          aria-current={active === 'transfer' ? 'page' : undefined}
          className="group -mt-6 flex min-w-[64px] flex-col items-center outline-none"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-saffron text-ink shadow-[0_4px_14px_rgba(244,182,63,0.45)] transition-transform duration-150 group-hover:-translate-y-0.5 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-teal">
            <ArrowLeftRight size={24} strokeWidth={STROKE} />
          </span>
          <span className={`mt-1 text-label-sm ${active === 'transfer' ? 'text-teal' : 'text-ink'}`}>Move money</span>
        </button>
        <NavItem label="Insights" icon={BarChart3} active={active === 'analytics'} onClick={() => onNavigate('analytics')} />
        <NavItem label="More" icon={MoreHorizontal} active={active === 'more'} onClick={() => onNavigate('more')} />
      </div>
    </nav>
  );
}

function NavItem({
  label,
  icon: Icon,
  active = false,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex min-h-[52px] min-w-[56px] flex-col items-center justify-center rounded-xl pb-1 outline-none transition-colors duration-150 active:scale-95 focus-visible:ring-2 focus-visible:ring-teal ${
        active ? 'text-teal' : 'text-ink-muted hover:text-teal'
      }`}
    >
      <Icon size={22} strokeWidth={active ? 2.25 : STROKE} />
      <span className="mt-0.5 text-label-sm">{label}</span>
      {active && <span className="absolute bottom-0 h-0.5 w-8 rounded-full bg-saffron" />}
    </button>
  );
}
