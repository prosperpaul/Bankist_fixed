'use client';

type NavId = 'home' | 'payments' | 'cards' | 'profile';

interface BottomNavBarProps {
  active?: NavId;
}

const items: Array<{ id: NavId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'cards', label: 'Cards', icon: 'credit_card' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export default function BottomNavBar({ active = 'home' }: BottomNavBarProps) {
  return (
    <nav className="bg-white fixed bottom-0 w-full z-50 border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
      <div className="flex justify-around items-center px-4 py-2 w-full h-20 pb-6">
        {items.map(item => {
          const isActive = item.id === active;
          return (
            <a
              key={item.id}
              href="#"
              className={
                isActive
                  ? 'flex flex-col items-center justify-center bg-emerald-50 text-emerald-700 rounded-xl p-2 active:scale-90 transition-transform duration-200'
                  : 'flex flex-col items-center justify-center text-slate-500 p-2 hover:text-slate-900 active:scale-90 transition-transform duration-200'
              }
            >
              <span
                className="material-symbols-outlined"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="text-xs font-medium">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
