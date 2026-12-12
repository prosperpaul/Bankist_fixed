'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CreditCard,
  Gift,
  Home,
  Landmark,
  LifeBuoy,
  LogOut,
  MoreHorizontal,
  PiggyBank,
  Settings,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

// The Tidewater bottom bar + "More" sheet, shared by every main screen.

export type NavTarget =
  | 'home'
  | 'cards'
  | 'transfer'
  | 'analytics'
  | 'loans'
  | 'goals'
  | 'investments'
  | 'rewards'
  | 'support'
  | 'settings'
  | 'logout';

const STROKE = 1.75;

const moreItems: { label: string; icon: LucideIcon; target: NavTarget }[] = [
  { label: 'Loans', icon: Landmark, target: 'loans' },
  { label: 'Savings goals', icon: PiggyBank, target: 'goals' },
  { label: 'Investments', icon: TrendingUp, target: 'investments' },
  { label: 'Rewards', icon: Gift, target: 'rewards' },
  { label: 'Help and support', icon: LifeBuoy, target: 'support' },
  { label: 'Settings', icon: Settings, target: 'settings' },
];

export default function AppNav({
  active,
  timer,
  onNavigate,
}: {
  active: 'home' | 'cards' | 'transfer' | 'analytics' | null;
  timer: number;
  onNavigate: (target: NavTarget) => void;
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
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
          <NavItem label="More" icon={MoreHorizontal} onClick={() => setMoreOpen(true)} />
        </div>
      </nav>

      {moreOpen && (
        <MoreSheet
          timer={timer}
          onClose={() => setMoreOpen(false)}
          onPick={target => {
            setMoreOpen(false);
            onNavigate(target);
          }}
        />
      )}
    </>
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

function MoreSheet({
  timer,
  onClose,
  onPick,
}: {
  timer: number;
  onClose: () => void;
  onPick: (target: NavTarget) => void;
}) {
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mins = Math.floor(timer / 60);
  const secs = String(timer % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label="More">
      <button type="button" aria-label="Close" onClick={onClose} className="tw-scrim absolute inset-0 bg-primary/30" />
      <div className="tw-sheet relative w-full max-w-[28rem] rounded-t-[28px] border border-line bg-card px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h2 className="mb-3 px-1 font-heading text-headline-sm text-ink">More</h2>
        <div className="grid grid-cols-3 gap-2">
          {moreItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                ref={i === 0 ? firstButton : undefined}
                type="button"
                onClick={() => onPick(item.target)}
                className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-canvas/50 p-3 text-center outline-none transition duration-150 hover:border-teal/40 hover:bg-secondary-container/30 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-teal"
              >
                <Icon size={22} strokeWidth={STROKE} className="text-teal" />
                <span className="text-label-md text-ink">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-line px-4 py-3">
          <span className="text-body-sm text-ink-muted">
            For your safety you&apos;ll be signed out in{' '}
            <span className="tabular-nums text-ink">
              {mins}:{secs}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onPick('logout')}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-label-lg text-money-out outline-none hover:bg-error-container/50 focus-visible:ring-2 focus-visible:ring-money-out"
          >
            <LogOut size={18} strokeWidth={STROKE} />
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
