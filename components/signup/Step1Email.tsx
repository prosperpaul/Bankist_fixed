'use client';

interface Step1EmailProps {
  email: string;
  onEmailChange: (v: string) => void;
  onContinue: () => void;
  onGoToLogin: () => void;
}

export default function Step1Email({
  email,
  onEmailChange,
  onContinue,
  onGoToLogin,
}: Step1EmailProps) {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div className="w-full max-w-md">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 1 of 6
          </span>
          <span className="text-white/40">17%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] transition-all duration-500 ease-out"
            style={{ width: '17%' }}
          />
        </div>
      </div>

      {/* Glass card */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl shadow-2xl shadow-black/40 md:p-10">
        <form
          className="space-y-6"
          onSubmit={e => {
            e.preventDefault();
            if (valid) onContinue();
          }}
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Let&apos;s start with your <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">email</span>
            </h1>
            <p className="mt-2 text-sm text-white/50">
              We&apos;ll use this to help you sign in and keep your account secure.
            </p>
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-xs font-medium text-white/60"
            >
              EMAIL ADDRESS
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={e => onEmailChange(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-base text-white placeholder-white/30 outline-none transition focus:border-[#a78bfa]/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#a78bfa]/20"
            />
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3.5">
            <span
              className="material-symbols-outlined mt-0.5 text-[#a78bfa]"
              style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}
            >
              verified_user
            </span>
            <p className="text-xs leading-relaxed text-white/50">
              Your data is encrypted with bank-level security protocols.
            </p>
          </div>

          <button
            type="submit"
            disabled={!valid}
            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Continue
              <span
                className="material-symbols-outlined transition group-hover:translate-x-1"
                style={{ fontSize: 20 }}
              >
                arrow_forward
              </span>
            </span>
          </button>

          <p className="text-center text-sm text-white/50">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onGoToLogin}
              className="font-semibold text-[#a78bfa] transition hover:text-[#c4b5fd]"
            >
              Log in
            </button>
          </p>
        </form>
      </div>

      {/* Trust badges */}
      <div className="mt-6 flex items-center justify-center gap-4 text-xs text-white/40">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
            lock
          </span>
          <span className="font-medium uppercase tracking-widest">SSL Secure</span>
        </div>
        <div className="h-3 w-px bg-white/10" />
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
            shield
          </span>
          <span className="font-medium uppercase tracking-widest">FDIC Insured</span>
        </div>
      </div>
    </div>
  );
}
