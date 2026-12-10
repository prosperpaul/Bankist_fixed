'use client';

interface MaintenancePageProps {
  estimatedRecovery?: string;
  progressPct?: number;
  onEmailSupport?: () => void;
  onSystemStatus?: () => void;
  onHelp?: () => void;
}

export default function MaintenancePage({
  estimatedRecovery = 'Today at 2:00 PM CET',
  progressPct = 66,
  onEmailSupport,
  onSystemStatus,
  onHelp,
}: MaintenancePageProps) {
  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col selection:bg-secondary-container">
      {/* Topbar */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        <div className="flex items-center justify-between px-8 w-full max-w-7xl mx-auto h-16">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-2xl">
              account_balance
            </span>
            <span className="text-xl font-bold text-slate-900 tracking-tight">Bankist</span>
          </div>
          <button
            type="button"
            onClick={onHelp}
            className="material-symbols-outlined text-slate-500 hover:bg-slate-50 transition-colors p-2 rounded-full"
            aria-label="Help"
          >
            help_outline
          </button>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-margin py-3xl">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-gutter items-center">
          {/* Left: copy + status + actions */}
          <div className="md:col-span-7 flex flex-col gap-md text-left">
            <div className="inline-flex items-center gap-sm px-md py-xs bg-secondary-container/30 text-on-secondary-container rounded-full w-fit">
              <span className="flex h-2 w-2 rounded-full bg-secondary animate-pulse" />
              <span className="font-label-md text-label-md uppercase tracking-widest">
                System upgrading
              </span>
            </div>
            <h1 className="font-h1 text-h1 text-primary-container leading-tight">
              Improving your banking experience.
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              We&apos;re currently performing scheduled maintenance to enhance our
              platform&apos;s security and speed. We&apos;ll be back shortly to help you
              manage your finances even better.
            </p>

            {/* Status card */}
            <div className="mt-lg p-lg bg-surface-container-lowest rounded-xl border border-outline-variant/30 shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <div className="p-sm bg-secondary-container rounded-lg">
                    <span className="material-symbols-outlined text-secondary">
                      schedule
                    </span>
                  </div>
                  <div>
                    <p className="font-label-md text-label-md text-outline uppercase tracking-widest">
                      Estimated recovery
                    </p>
                    <p className="font-h3 text-h3 text-primary-container">
                      {estimatedRecovery}
                    </p>
                  </div>
                </div>
                <div className="h-1 bg-surface-container overflow-hidden rounded-full w-full md:w-32">
                  <div
                    className="h-full bg-secondary relative overflow-hidden"
                    style={{ width: `${progressPct}%` }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, rgba(85,252,218,0.4), transparent)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 1.5s infinite',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-xl flex flex-wrap gap-md">
              <button
                type="button"
                onClick={onEmailSupport}
                className="bg-primary-container text-white px-xl py-md rounded-xl font-semibold hover:opacity-90 active:scale-95 transition-all duration-150 flex items-center gap-sm"
              >
                <span className="material-symbols-outlined">mail</span>
                Email support
              </button>
              <button
                type="button"
                onClick={onSystemStatus}
                className="bg-secondary-container text-on-secondary-container px-xl py-md rounded-xl font-semibold hover:brightness-95 active:scale-95 transition-all duration-150 flex items-center gap-sm border border-secondary/20"
              >
                <span className="material-symbols-outlined">monitor_heart</span>
                System status
              </button>
            </div>
          </div>

          {/* Right: visual */}
          <div className="md:col-span-5 relative flex justify-center items-center">
            <div className="relative w-full aspect-square max-w-[400px]">
              <div className="absolute inset-0 bg-secondary/10 rounded-full blur-3xl opacity-50 scale-110" />

              {/* Rotated card visual */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-40 bg-primary-container rounded-2xl shadow-2xl -rotate-6 z-10 flex flex-col justify-between p-md text-white overflow-hidden">
                <div className="flex justify-between items-start">
                  <span className="material-symbols-outlined text-secondary-container text-3xl">
                    contactless
                  </span>
                  <div className="w-10 h-8 bg-secondary-container/20 rounded-md" />
                </div>
                <div className="space-y-xs">
                  <div className="h-3 w-32 bg-white/20 rounded" />
                  <div className="h-3 w-20 bg-white/20 rounded" />
                </div>
                <div className="absolute -right-4 bottom-4 px-md py-xs bg-secondary text-primary font-bold rounded-lg rotate-12 shadow-lg flex items-center gap-sm text-sm">
                  <span className="material-symbols-outlined text-sm">build</span>
                  Tuning up
                </div>
              </div>

              {/* Floating data card */}
              <div className="absolute top-1/4 right-0 w-32 h-20 bg-white rounded-xl shadow-lg z-20 p-sm border border-outline-variant/20 flex flex-col gap-xs">
                <div className="h-2 w-1/2 bg-surface-container rounded" />
                <div className="h-4 w-full bg-secondary-container/40 rounded" />
                <div className="h-2 w-3/4 bg-surface-container rounded" />
              </div>

              {/* Spinner */}
              <div className="absolute bottom-1/4 left-0 w-24 h-24 bg-white rounded-full shadow-lg z-20 flex items-center justify-center border border-outline-variant/20">
                <div
                  className="relative w-16 h-16 rounded-full border-4 border-secondary-container border-t-secondary animate-spin"
                  style={{ animationDuration: '3s' }}
                />
                <span className="material-symbols-outlined absolute text-secondary">
                  sync
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-50 py-12 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-8 max-w-7xl mx-auto">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-900">
                account_balance
              </span>
              <span className="text-lg font-bold text-slate-900">Bankist</span>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed max-w-xs">
              © {new Date().getFullYear()} Bankist Financial Inc. Member FDIC. Equal
              Housing Lender.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-3">
              <p className="font-label-md text-label-md text-primary tracking-widest uppercase mb-1">
                Company
              </p>
              <a
                href="#"
                className="text-slate-500 hover:text-slate-900 transition-all duration-200 text-sm"
              >
                Security
              </a>
              <a
                href="#"
                className="text-slate-500 hover:text-slate-900 transition-all duration-200 text-sm"
              >
                Privacy policy
              </a>
            </div>
            <div className="flex flex-col gap-3">
              <p className="font-label-md text-label-md text-primary tracking-widest uppercase mb-1">
                Help
              </p>
              <button
                type="button"
                onClick={onSystemStatus}
                className="text-secondary underline underline-offset-4 text-sm font-semibold text-left"
              >
                System status
              </button>
              <button
                type="button"
                onClick={onEmailSupport}
                className="text-slate-500 hover:text-slate-900 transition-all duration-200 text-sm text-left"
              >
                Contact support
              </button>
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
