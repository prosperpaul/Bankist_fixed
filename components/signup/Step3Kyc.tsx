'use client';

import { useState } from 'react';

interface Step3KycProps {
  onBack: () => void;
  onContinue: () => void;
  onSaveAndExit: () => void;
}

export default function Step3Kyc({ onBack, onContinue, onSaveAndExit }: Step3KycProps) {
  const [idUploaded, setIdUploaded] = useState(false);
  const [selfieUploaded, setSelfieUploaded] = useState(false);
  const canContinue = idUploaded && selfieUploaded;

  return (
    <div className="w-full max-w-3xl">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium uppercase tracking-[0.2em] text-[#a78bfa]">
            Step 3 of 6
          </span>
          <span className="text-white/40">50%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#06b6d4] transition-all duration-500 ease-out"
            style={{ width: '50%' }}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl shadow-2xl shadow-black/40 md:p-10">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Verify your{' '}
            <span className="bg-gradient-to-r from-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">
              identity
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
            Upload a government ID and a quick selfie. This is a demo — tap the boxes to mark them complete.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Government ID */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#a78bfa]/15">
              <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 22 }}>
                badge
              </span>
            </div>
            <h3 className="mb-1 text-base font-semibold">Government ID</h3>
            <p className="mb-5 text-xs text-white/50">
              Passport, driver&apos;s license, or national ID.
            </p>

            <button
              type="button"
              onClick={() => setIdUploaded(v => !v)}
              className={
                'group flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition ' +
                (idUploaded
                  ? 'border-[#06b6d4]/50 bg-[#06b6d4]/10'
                  : 'border-white/15 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]')
              }
            >
              {idUploaded ? (
                <>
                  <span
                    className="material-symbols-outlined mb-2 text-[#06b6d4]"
                    style={{ fontSize: 32, fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <span className="text-xs font-medium uppercase tracking-widest text-[#06b6d4]">
                    Uploaded · tap to replace
                  </span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined mb-2 text-white/40 group-hover:text-white/70" style={{ fontSize: 32 }}>
                    add_a_photo
                  </span>
                  <span className="text-xs font-medium uppercase tracking-widest text-white/40 group-hover:text-white/70">
                    Tap to upload
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Selfie */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#a78bfa]/15">
              <span className="material-symbols-outlined text-[#a78bfa]" style={{ fontSize: 22 }}>
                face
              </span>
            </div>
            <h3 className="mb-1 text-base font-semibold">Selfie</h3>
            <p className="mb-5 text-xs text-white/50">
              A clear photo of yourself facing the camera.
            </p>

            <button
              type="button"
              onClick={() => setSelfieUploaded(v => !v)}
              className={
                'group flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition ' +
                (selfieUploaded
                  ? 'border-[#06b6d4]/50 bg-[#06b6d4]/10'
                  : 'border-white/15 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]')
              }
            >
              {selfieUploaded ? (
                <>
                  <span
                    className="material-symbols-outlined mb-2 text-[#06b6d4]"
                    style={{ fontSize: 32, fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <span className="text-xs font-medium uppercase tracking-widest text-[#06b6d4]">
                    Captured · tap to retake
                  </span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined mb-2 text-white/40 group-hover:text-white/70" style={{ fontSize: 32 }}>
                    camera_front
                  </span>
                  <span className="text-xs font-medium uppercase tracking-widest text-white/40 group-hover:text-white/70">
                    Tap to capture
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Security disclaimer */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <span className="material-symbols-outlined mt-0.5 text-[#a78bfa]" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>
            lock
          </span>
          <p className="text-xs leading-relaxed text-white/50">
            Your documents are encrypted in transit and at rest. Bankist never shares your KYC data with third parties without consent.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 md:flex-row">
            <button
              type="button"
              onClick={onBack}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
            >
              Back
            </button>
            <button
              type="button"
              onClick={onSaveAndExit}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
            >
              Save and exit
            </button>
          </div>
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#06b6d4] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7c3aed]/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Continue
              <span className="material-symbols-outlined transition group-hover:translate-x-1" style={{ fontSize: 18 }}>
                arrow_forward
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
