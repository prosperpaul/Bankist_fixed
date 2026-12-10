'use client';

interface NotFoundPageProps {
  onGoHome: () => void;
  onContactSupport: () => void;
  onSearchHelp: () => void;
}

export default function NotFoundPage({
  onGoHome,
  onContactSupport,
  onSearchHelp,
}: NotFoundPageProps) {
  return (
    <div className="bg-background font-body-md text-on-background min-h-screen flex flex-col">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto tracking-tight">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-2xl">
              account_balance
            </span>
            <span className="text-xl font-bold text-slate-900">Bankist</span>
          </div>
          <button
            type="button"
            onClick={onContactSupport}
            className="text-slate-500 hover:bg-slate-50 transition-colors px-4 py-2 rounded-lg font-medium"
          >
            Support
          </button>
        </div>
      </header>

      <main
        className="flex-grow flex flex-col items-center justify-center pt-24 px-6 md:px-12"
        style={{
          background: 'radial-gradient(circle at center, #ffffff 0%, #faf9fb 100%)',
        }}
      >
        <div className="max-w-3xl w-full text-center space-y-8 relative">
          {/* Visual */}
          <div className="relative flex justify-center mb-12">
            <div className="w-64 h-64 md:w-80 md:h-80 relative flex items-center justify-center">
              <div className="absolute inset-0 bg-secondary/10 rounded-full scale-110 blur-xl" />
              <div className="absolute inset-0 bg-primary/5 rounded-full scale-90" />
              <div className="relative z-10 bg-white p-8 rounded-[2rem] shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
                <span
                  className="material-symbols-outlined text-primary"
                  style={{ fontSize: 120 }}
                >
                  explore_off
                </span>
              </div>
              <div className="absolute -top-4 -right-4 bg-secondary-container text-on-secondary-container px-4 py-2 rounded-full font-label-md text-xs shadow-sm uppercase tracking-widest">
                404 · not_found
              </div>
            </div>
          </div>

          <h1 className="font-display text-[120px] md:text-[160px] text-primary-container leading-none tracking-tighter opacity-10 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 -z-10 select-none pointer-events-none">
            404
          </h1>

          <div className="space-y-4">
            <h2 className="font-h1 text-h1 text-on-background">
              Oops! This page seems to have wandered off.
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg mx-auto">
              The link you followed might be broken, or the page has been moved to a new
              destination in our digital vault.
            </p>
          </div>

          <div className="pt-8 flex flex-col items-center gap-6">
            <button
              type="button"
              onClick={onGoHome}
              className="bg-primary text-white font-h3 text-h3 px-12 py-5 rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] active:scale-[0.98] transition-all duration-150 hover:bg-slate-800 flex items-center gap-3"
            >
              <span className="material-symbols-outlined">dashboard</span>
              Back to dashboard
            </button>
            <div className="flex flex-wrap justify-center gap-8 pt-4">
              <button
                type="button"
                onClick={onContactSupport}
                className="flex items-center gap-2 font-body-md text-body-md text-secondary font-semibold hover:opacity-80 transition-opacity"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  contact_support
                </span>
                Contact support
              </button>
              <button
                type="button"
                onClick={onSearchHelp}
                className="flex items-center gap-2 font-body-md text-body-md text-secondary font-semibold hover:opacity-80 transition-opacity"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  search
                </span>
                Search help center
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-slate-200 bg-slate-50 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 py-12 max-w-7xl mx-auto gap-6 text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-900">Bankist</span>
            <span className="text-slate-500">
              © {new Date().getFullYear()} Bankist Banking. Member FDIC.
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            <a href="#" className="text-slate-500 hover:text-secondary transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-slate-500 hover:text-secondary transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-slate-500 hover:text-secondary transition-colors">
              Security
            </a>
            <a href="#" className="text-slate-500 hover:text-secondary transition-colors">
              Help Center
            </a>
          </div>
        </div>
      </footer>

      <div className="fixed inset-0 pointer-events-none -z-20 opacity-30">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-secondary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
      </div>
    </div>
  );
}
