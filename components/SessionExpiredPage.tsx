'use client';

interface SessionExpiredPageProps {
  onLoginAgain: () => void;
  onReturnHome: () => void;
}

export default function SessionExpiredPage({
  onLoginAgain,
  onReturnHome,
}: SessionExpiredPageProps) {
  return (
    <div className="flex flex-col min-h-screen text-on-background bg-background">
      {/* Topbar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-center items-center px-6 h-20 bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-primary-container text-2xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            shield
          </span>
          <span className="text-xl font-bold text-primary-container tracking-tighter">
            Bankist
          </span>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-margin pt-20 pb-10">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-[2rem] p-10 md:p-12 shadow-[0_20px_48px_rgba(10,37,64,0.08)] text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-container/20 rounded-full">
                <span
                  className="material-symbols-outlined text-on-secondary-container"
                  style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}
                >
                  verified_user
                </span>
                <span className="font-label-md text-label-md text-on-secondary-container uppercase tracking-widest">
                  Secure session
                </span>
              </div>
            </div>

            <div className="mb-8 flex justify-center">
              <div
                className="w-24 h-24 bg-secondary-container/10 rounded-full flex items-center justify-center"
                style={{ boxShadow: '0 0 20px rgba(0, 212, 180, 0.15)' }}
              >
                <div className="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-primary-container text-4xl"
                  >
                    lock_clock
                  </span>
                </div>
              </div>
            </div>

            <h1 className="font-h1 text-h1 text-primary-container mb-4">
              Your session has expired
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mb-10 max-w-sm mx-auto">
              For your security, we&apos;ve logged you out after 5 minutes of inactivity.
              Don&apos;t worry, your data is safe.
            </p>

            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={onLoginAgain}
                className="w-full bg-primary-container text-white py-4 px-8 rounded-xl font-body-md font-semibold transition-all active:scale-[0.98] hover:opacity-90 shadow-lg"
              >
                Login again
              </button>
              <button
                type="button"
                onClick={onReturnHome}
                className="w-full bg-transparent text-primary-container py-4 px-8 rounded-xl font-body-md font-semibold border-[1.5px] border-slate-200 hover:bg-slate-50 transition-all active:scale-[0.98]"
              >
                Return to home
              </button>
            </div>

            <div className="mt-12 flex flex-col items-center gap-6">
              <div className="flex items-center gap-8 opacity-40">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold tracking-widest text-primary-container uppercase mb-1">
                    Member
                  </span>
                  <span className="text-xl font-extrabold text-primary-container">FDIC</span>
                </div>
                <div className="h-8 w-[1px] bg-slate-300" />
                <div className="flex flex-col items-center">
                  <span className="material-symbols-outlined text-2xl text-primary-container">
                    security
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-primary-container uppercase">
                    256-bit
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-gutter">
            <div className="p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-slate-100 flex items-start gap-4">
              <div className="p-2 bg-secondary-container/20 rounded-lg shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container">
                  support_agent
                </span>
              </div>
              <div>
                <h3 className="font-h3 text-body-sm font-bold text-primary-container">
                  Need help?
                </h3>
                <p className="font-body-sm text-[13px] text-on-surface-variant">
                  Our support team is available 24/7 for urgent security concerns.
                </p>
              </div>
            </div>
            <div className="p-6 bg-white/60 backdrop-blur-sm rounded-xl border border-slate-100 flex items-start gap-4">
              <div className="p-2 bg-secondary-container/20 rounded-lg shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container">
                  phonelink_lock
                </span>
              </div>
              <div>
                <h3 className="font-h3 text-body-sm font-bold text-primary-container">
                  Security tips
                </h3>
                <p className="font-body-sm text-[13px] text-on-surface-variant">
                  Always ensure you are on bankist.com before entering credentials.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 px-margin text-center">
        <p className="font-label-md text-[11px] text-slate-400 tracking-widest uppercase">
          © {new Date().getFullYear()} Bankist Financial Group. All rights reserved.
        </p>
      </footer>

      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-secondary-container/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-primary-container/5 blur-[100px] rounded-full" />
      </div>
    </div>
  );
}
