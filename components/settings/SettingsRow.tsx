'use client';

interface SettingsRowProps {
  icon: string;
  title: string;
  description: string;
  onClick?: () => void;
}

export default function SettingsRow({ icon, title, description, onClick }: SettingsRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left flex items-center justify-between p-lg hover:bg-slate-50 transition-colors group"
    >
      <div className="flex items-center gap-lg">
        <div className="h-10 w-10 rounded-lg bg-secondary-container/20 flex items-center justify-center text-secondary shrink-0">
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <div>
          <p className="font-body-md text-body-md font-semibold text-primary">{title}</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>
        </div>
      </div>
      <span className="material-symbols-outlined text-slate-300 group-hover:translate-x-1 transition-transform">
        chevron_right
      </span>
    </button>
  );
}
