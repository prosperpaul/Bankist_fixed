'use client';

import { ArrowLeftRight, BarChart3, CreditCard, Home, MoreHorizontal, ReceiptText, Waves, type LucideIcon } from 'lucide-react';

// Main navigation, shared by every main screen: a bottom bar on phones and
// a left sidebar on desktop (lg, 1024px and up). Pages add `lg:pl-64` so
// their content clears the sidebar.

export type NavTarget =
  | 'home'
  | 'cards'
  | 'transfer'
  | 'analytics'
  | 'transactions'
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
  | 'logout'
  /** Open Transactions searching for the text after "search:". */
  | `search:${string}`;

export type NavSection = 'home' | 'cards' | 'transfer' | 'analytics' | 'transactions' | 'more';

const STROKE = 1.75;

const sidebarItems: { label: string; icon: LucideIcon; target: NavSection }[] = [
  { label: 'Home', icon: Home, target: 'home' },
  { label: 'Cards', icon: CreditCard, target: 'cards' },
  { label: 'Move money', icon: ArrowLeftRight, target: 'transfer' },
  { label: 'Insights', icon: BarChart3, target: 'analytics' },
  { label: 'Transactions', icon: ReceiptText, target: 'transactions' },
  { label: 'More', icon: MoreHorizontal, target: 'more' },
];

export default function AppNav({
  active,
  ownerName,
  onNavigate,
}: {
  active: NavSection | null;
  /** Shown at the foot of the desktop sidebar. */
  ownerName?: string;
  /** Seconds until automatic sign-out (shown on the More page). */
  timer?: number;
  onNavigate: (target: NavTarget) => void;
}) {
  return (
    <>
      <Sidebar active={active} ownerName={ownerName} onNavigate={onNavigate} />
      <BottomBar active={active} onNavigate={onNavigate} />
    </>
  );
}

function Sidebar({
  active,
  ownerName,
  onNavigate,
}: {
  active: NavSection | null;
  ownerName?: string;
  onNavigate: (target: NavTarget) => void;
}) {
  const initials = (ownerName ?? '')
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-card px-4 py-6 lg:flex">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-8 flex items-center gap-3 rounded-xl px-2 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-petrol text-white">
          <Waves size={22} strokeWidth={STROKE} />
        </span>
        <span className="font-heading text-headline-md text-ink">Bankist</span>
      </button>

      <nav aria-label="Main" className="flex-1">
        <ul className="space-y-1">
          {sidebarItems.map(item => {
            const Icon = item.icon;
            const on = active === item.target;
            return (
              <li key={item.target}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  aria-current={on ? 'page' : undefined}
                  className={`flex min-h-[48px] w-full items-center gap-4 rounded-xl px-4 text-left text-body-lg outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-teal ${
                    on ? 'bg-surface-container font-semibold text-teal' : 'text-ink hover:bg-surface-container-low'
                  }`}
                >
                  <Icon size={22} strokeWidth={on ? 2.25 : STROKE} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {ownerName && (
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 rounded-xl border-t border-line px-2 pt-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-label-lg text-on-secondary-fixed">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-label-lg text-ink">{ownerName}</span>
            <span className="block text-body-sm text-ink-muted">Personal banking</span>
          </span>
        </button>
      )}
    </aside>
  );
}

function BottomBar({ active, onNavigate }: { active: NavSection | null; onNavigate: (target: NavTarget) => void }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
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
