'use client';

import { formatTimer } from '@/lib/format';

interface TopAppBarProps {
  ownerName: string;
  timer: number;
  onLogout: () => void;
}

export default function TopAppBar({ ownerName, timer, onLogout }: TopAppBarProps) {
  const initials = ownerName
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex justify-between items-center w-full px-4 h-16 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-secondary-container bg-primary-container text-white flex items-center justify-center font-semibold text-sm">
            {initials}
          </div>
          <h1 className="font-semibold text-lg tracking-tight text-slate-900">
            Digital Bank
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden md:flex bg-surface-container-low px-3 py-1.5 rounded-full items-center gap-2 border border-outline-variant">
            <span className="material-symbols-outlined text-secondary" style={{ fontSize: 18 }}>
              timer
            </span>
            <span className="text-label-md font-financial-data text-on-surface-variant">
              Session: {formatTimer(timer)}
            </span>
          </div>
          <button
            className="p-2 rounded-full text-slate-900 hover:bg-slate-50 transition-colors active:scale-95 duration-150"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button
            onClick={onLogout}
            className="p-2 rounded-full text-slate-900 hover:bg-red-50 hover:text-red-600 transition-colors active:scale-95 duration-150"
            aria-label="Logout"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
