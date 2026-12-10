'use client';

interface QuickActionsProps {
  onSend?: () => void;
  onRequest?: () => void;
  onPayBills?: () => void;
  onDeposit?: () => void;
}

export default function QuickActions({
  onSend,
  onRequest,
  onPayBills,
  onDeposit,
}: QuickActionsProps) {
  const actions = [
    { label: 'Send', icon: 'send', onClick: onSend, gradient: 'from-[#7c3aed] to-[#a78bfa]' },
    { label: 'Request', icon: 'south_west', onClick: onRequest, gradient: 'from-[#06b6d4] to-[#22d3ee]' },
    { label: 'Pay bills', icon: 'receipt_long', onClick: onPayBills, gradient: 'from-[#ec4899] to-[#f472b6]' },
    { label: 'Top up', icon: 'add_circle', onClick: onDeposit, gradient: 'from-[#10b981] to-[#34d399]' },
  ];

  return (
    <section>
      <div className="grid grid-cols-4 gap-3">
        {actions.map(a => (
          <button
            key={a.label}
            onClick={a.onClick}
            type="button"
            className="group flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.06] active:scale-95"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${a.gradient} shadow-lg transition group-hover:scale-110`}
            >
              <span className="material-symbols-outlined text-white" style={{ fontSize: 22 }}>
                {a.icon}
              </span>
            </span>
            <span className="text-xs font-medium text-white/80">{a.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
