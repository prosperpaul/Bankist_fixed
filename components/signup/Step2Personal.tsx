'use client';

import type { SignupData } from './types';

interface Step2PersonalProps {
  data: SignupData;
  onUpdate: (patch: Partial<SignupData>) => void;
  onBack: () => void;
  onContinue: () => void;
}

const inputClass =
  'w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-base text-white placeholder-white/30 outline-none transition focus:border-[#a78bfa]/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#a78bfa]/20';
const labelClass = 'mb-1.5 block text-xs font-medium text-white/60';

export default function Step2Personal({
  data,
  onUpdate,
  onBack,
  onContinue,
}: Step2PersonalProps) {
  const valid =
    data.firstName.trim().length > 0 &&
    data.lastName.trim().length > 0 &&
    data.dob.length > 0 &&
    data.street.trim().length > 0 &&
    data.city.trim().length > 0 &&
    data.region.trim().length > 0 &&
    data.zip.trim().length > 0;

  return (
    <div className="w-full max-w-xl">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 2 of 6
          </span>
          <span className="text-white/40">33%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] transition-all duration-500 ease-out"
            style={{ width: '33%' }}
          />
        </div>
      </div>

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
              Tell us a bit{' '}
              <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">
                about you
              </span>
            </h1>
            <p className="mt-2 text-sm text-white/50">
              We need this to open your account and verify your identity.
            </p>
          </div>

          {/* Legal Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-widest text-white/60">
                Legal identity
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="first_name" className={labelClass}>FIRST NAME</label>
                <input
                  id="first_name"
                  type="text"
                  value={data.firstName}
                  onChange={e => onUpdate({ firstName: e.target.value })}
                  placeholder="Jonathan"
                  autoComplete="given-name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="last_name" className={labelClass}>LAST NAME</label>
                <input
                  id="last_name"
                  type="text"
                  value={data.lastName}
                  onChange={e => onUpdate({ lastName: e.target.value })}
                  placeholder="Anderson"
                  autoComplete="family-name"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="dob" className={labelClass}>DATE OF BIRTH</label>
              <input
                id="dob"
                type="date"
                value={data.dob}
                onChange={e => onUpdate({ dob: e.target.value })}
                className={inputClass + ' [color-scheme:dark]'}
              />
              <p className="mt-1.5 text-xs text-white/40">You must be 18 or older.</p>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-widest text-white/60">
                Residential address
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div>
              <label htmlFor="street" className={labelClass}>STREET ADDRESS</label>
              <input
                id="street"
                type="text"
                value={data.street}
                onChange={e => onUpdate({ street: e.target.value })}
                placeholder="123 Financial District Way"
                autoComplete="street-address"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div className="col-span-2 md:col-span-1">
                <label htmlFor="city" className={labelClass}>CITY</label>
                <input
                  id="city"
                  type="text"
                  value={data.city}
                  onChange={e => onUpdate({ city: e.target.value })}
                  placeholder="Berlin"
                  autoComplete="address-level2"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="region" className={labelClass}>REGION</label>
                <input
                  id="region"
                  type="text"
                  value={data.region}
                  onChange={e => onUpdate({ region: e.target.value })}
                  placeholder="BE"
                  autoComplete="address-level1"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="zip" className={labelClass}>POSTAL CODE</label>
                <input
                  id="zip"
                  type="text"
                  value={data.zip}
                  onChange={e => onUpdate({ zip: e.target.value })}
                  placeholder="10115"
                  autoComplete="postal-code"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 md:flex-row">
            <button
              type="button"
              onClick={onBack}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-3.5 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white md:w-1/3"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!valid}
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 md:w-2/3"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Continue
                <span className="material-symbols-outlined transition group-hover:translate-x-1" style={{ fontSize: 20 }}>
                  arrow_forward
                </span>
              </span>
            </button>
          </div>
        </form>
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-white/40">
        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock</span>
        Your data is encrypted and stored securely.
      </p>
    </div>
  );
}
