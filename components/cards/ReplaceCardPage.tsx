'use client';

import { useState } from 'react';
import type { Card } from '@/lib/types';
import { formatEUR } from '@/lib/format';

interface ReplaceCardPageProps {
  card: Card;
  onBack: () => void;
  onCompleted: () => void;
  onNotification: (msg: string) => void;
}

type Step = 1 | 2 | 3;

type Reason = 'damaged' | 'lost' | 'stolen' | 'compromised' | 'worn';
type Speed = 'standard' | 'express';

const reasons: Array<{ id: Reason; icon: string; title: string; desc: string; feeLabel: string }> = [
  {
    id: 'damaged',
    icon: 'build_circle',
    title: 'Damaged',
    desc: 'Physically broken or unreadable',
    feeLabel: 'Waived · free replacement',
  },
  {
    id: 'lost',
    icon: 'travel_explore',
    title: 'Lost',
    desc: "Can't find it anywhere",
    feeLabel: '€5 replacement fee',
  },
  {
    id: 'stolen',
    icon: 'gpp_bad',
    title: 'Stolen',
    desc: 'Report theft — current card locked immediately',
    feeLabel: 'Waived · free replacement',
  },
  {
    id: 'compromised',
    icon: 'report',
    title: 'Compromised',
    desc: 'Details may have leaked',
    feeLabel: 'Waived · free replacement',
  },
  {
    id: 'worn',
    icon: 'restart_alt',
    title: 'Worn out',
    desc: 'Chip, magstripe, or contactless faulty',
    feeLabel: 'Waived · free replacement',
  },
];

export default function ReplaceCardPage({
  card,
  onBack,
  onCompleted,
  onNotification,
}: ReplaceCardPageProps) {
  const [step, setStep] = useState<Step>(1);
  const [reason, setReason] = useState<Reason | null>(null);
  const [speed, setSpeed] = useState<Speed>('standard');
  const [editAddressOpen, setEditAddressOpen] = useState(false);
  const [address, setAddress] = useState({
    street: '123 Financial District',
    suite: 'Floor 4, Suite 200',
    city: 'Berlin',
    region: 'BE',
    postal: '10115',
  });
  const [draftAddress, setDraftAddress] = useState(address);

  const replacementFee = reason === 'lost' ? 5 : 0;
  const shippingFee = speed === 'express' ? 15 : 0;
  const total = replacementFee + shippingFee;

  const reasonLabel = reasons.find(r => r.id === reason)?.title ?? '';

  const Stepper = () => (
    <div className="flex items-center justify-between mb-8 px-2">
      <div className="flex flex-col items-center gap-2">
        <div
          className={
            'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ' +
            (step > 1
              ? 'bg-secondary text-white'
              : step === 1
                ? 'bg-primary-container text-white ring-4 ring-secondary-container/30'
                : 'bg-surface-variant text-on-surface-variant')
          }
        >
          {step > 1 ? (
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              check
            </span>
          ) : (
            '1'
          )}
        </div>
        <span
          className={
            'font-label-md text-label-md ' +
            (step >= 1 ? 'text-primary font-bold' : 'text-on-surface-variant')
          }
        >
          Reason
        </span>
      </div>
      <div
        className={
          'flex-1 h-[2px] mx-2 mb-6 ' + (step > 1 ? 'bg-secondary' : 'bg-surface-variant')
        }
      />
      <div className="flex flex-col items-center gap-2">
        <div
          className={
            'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ' +
            (step > 2
              ? 'bg-secondary text-white'
              : step === 2
                ? 'bg-primary-container text-white ring-4 ring-secondary-container/30'
                : 'bg-surface-variant text-on-surface-variant')
          }
        >
          {step > 2 ? (
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              check
            </span>
          ) : (
            '2'
          )}
        </div>
        <span
          className={
            'font-label-md text-label-md ' +
            (step >= 2 ? 'text-primary font-bold' : 'text-on-surface-variant')
          }
        >
          Confirm
        </span>
      </div>
      <div
        className={
          'flex-1 h-[2px] mx-2 mb-6 ' + (step > 2 ? 'bg-secondary' : 'bg-surface-variant')
        }
      />
      <div className="flex flex-col items-center gap-2">
        <div
          className={
            'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ' +
            (step === 3
              ? 'bg-primary-container text-white ring-4 ring-secondary-container/30'
              : 'bg-surface-variant text-on-surface-variant')
          }
        >
          3
        </div>
        <span
          className={
            'font-label-md text-label-md ' +
            (step >= 3 ? 'text-primary font-bold' : 'text-on-surface-variant')
          }
        >
          Finish
        </span>
      </div>
    </div>
  );

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen">
      {/* Topbar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-4 h-16 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={step === 1 ? onBack : () => setStep(prev => (prev - 1) as Step)}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors active:scale-95 duration-150"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <h1 className="font-semibold text-lg tracking-tight text-slate-900">
              Replace Card
            </h1>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-32 px-4 max-w-md mx-auto">
        <Stepper />

        {/* Step 1: Reason */}
        {step === 1 && (
          <div className="space-y-3">
            <h2 className="font-h3 text-h3 text-primary mb-3 px-1">
              Why are you replacing this card?
            </h2>
            {reasons.map(r => {
              const selected = reason === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setReason(r.id)}
                  className={
                    'w-full text-left p-md rounded-xl border transition-all flex gap-4 items-start ' +
                    (selected
                      ? 'border-2 border-secondary bg-secondary-container/10'
                      : 'border border-outline-variant/50 bg-white hover:border-secondary')
                  }
                >
                  <div
                    className={
                      'w-10 h-10 rounded-full flex items-center justify-center shrink-0 ' +
                      (selected
                        ? 'bg-secondary-container/30 text-secondary'
                        : 'bg-surface-container text-on-surface-variant')
                    }
                  >
                    <span className="material-symbols-outlined">{r.icon}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-financial-data text-financial-data text-primary">
                      {r.title}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {r.desc}
                    </p>
                    <p className="font-label-md text-label-md text-secondary mt-1 uppercase tracking-widest">
                      {r.feeLabel}
                    </p>
                  </div>
                  {selected && (
                    <span
                      className="material-symbols-outlined text-secondary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              disabled={!reason}
              onClick={() => setStep(2)}
              className={
                'w-full mt-6 h-14 rounded-xl font-bold tracking-wide shadow-lg transition-transform duration-150 ' +
                (reason
                  ? 'bg-primary text-white active:scale-95'
                  : 'bg-surface-container-highest text-outline cursor-not-allowed')
              }
            >
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Confirm */}
        {step === 2 && (
          <>
            <section className="mb-6">
              <div className="flex items-center justify-between mb-3 px-1">
                <h2 className="font-h3 text-h3 text-primary">Delivery address</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraftAddress(address);
                    setEditAddressOpen(true);
                  }}
                  className="text-secondary font-label-md text-label-md hover:underline uppercase tracking-widest"
                >
                  Edit
                </button>
              </div>
              <div className="bg-white p-md rounded-xl border border-outline-variant/50 shadow-[0_12px_24px_rgba(10,37,64,0.08)] flex gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-secondary">home</span>
                </div>
                <div>
                  <p className="font-financial-data text-financial-data text-primary">
                    Home address
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {address.street}
                    <br />
                    {address.suite && (
                      <>
                        {address.suite}
                        <br />
                      </>
                    )}
                    {address.city}, {address.region} {address.postal}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h2 className="font-h3 text-h3 text-primary mb-3 px-1">Delivery speed</h2>
              <div className="space-y-3">
                {([
                  {
                    id: 'standard' as Speed,
                    icon: 'local_post_office',
                    title: 'Standard delivery',
                    desc: '5–7 business days',
                    feeText: 'Free',
                    free: true,
                  },
                  {
                    id: 'express' as Speed,
                    icon: 'bolt',
                    title: 'Express delivery',
                    desc: '1–2 business days',
                    feeText: formatEUR(15),
                    free: false,
                  },
                ]).map(opt => {
                  const selected = speed === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSpeed(opt.id)}
                      className={
                        'w-full flex items-center justify-between p-md rounded-xl bg-white border transition-all text-left ' +
                        (selected
                          ? 'border-2 border-secondary'
                          : 'border border-outline-variant/50 hover:border-secondary')
                      }
                    >
                      <div className="flex gap-4 items-center">
                        <div
                          className={
                            'w-10 h-10 rounded-full flex items-center justify-center shrink-0 ' +
                            (selected
                              ? 'bg-secondary-container/30 text-secondary'
                              : 'bg-surface-container text-on-surface-variant')
                          }
                        >
                          <span className="material-symbols-outlined">{opt.icon}</span>
                        </div>
                        <div>
                          <p className="font-financial-data text-financial-data text-primary">
                            {opt.title}
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {opt.desc}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={
                            'font-financial-data text-financial-data ' +
                            (opt.free ? 'text-secondary' : 'text-primary')
                          }
                        >
                          {opt.feeText}
                        </p>
                        <div
                          className={
                            'mt-2 w-5 h-5 rounded-full border-2 flex items-center justify-center ml-auto ' +
                            (selected ? 'border-secondary' : 'border-outline')
                          }
                        >
                          {selected && (
                            <div className="w-2.5 h-2.5 rounded-full bg-secondary" />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-h3 text-h3 text-primary mb-3 px-1">Order summary</h2>
              <div className="bg-primary-container p-md rounded-xl text-on-primary-container">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-body-sm text-body-sm opacity-80">
                    Replacement card · {reasonLabel}
                  </span>
                  <span className="font-financial-data text-financial-data">
                    {replacementFee === 0 ? 'Free' : formatEUR(replacementFee)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-body-sm text-body-sm opacity-80">
                    {speed === 'standard' ? 'Standard shipping' : 'Express shipping'}
                  </span>
                  <span className="font-financial-data text-financial-data">
                    {shippingFee === 0 ? 'Free' : formatEUR(shippingFee)}
                  </span>
                </div>
                <div className="h-[1px] bg-white/10 mb-4" />
                <div className="flex justify-between items-center">
                  <span className="font-body-lg text-body-lg font-semibold text-white">
                    Total amount
                  </span>
                  <span className="font-h3 text-h3 text-secondary-fixed">
                    {total === 0 ? formatEUR(0) : formatEUR(total)}
                  </span>
                </div>
              </div>
            </section>

            <div className="flex gap-3 px-2 mb-8 items-start">
              <span
                className="material-symbols-outlined text-secondary"
                style={{ fontSize: 20 }}
              >
                verified_user
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Your card will be dispatched immediately. For your security, your current
                card ending in{' '}
                <span className="font-semibold text-primary">
                  {card.maskedPan.slice(-4)}
                </span>{' '}
                will be deactivated once the new card is activated.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-full bg-primary text-white h-14 rounded-xl font-bold tracking-wide shadow-lg active:scale-95 transition-transform duration-150"
            >
              Confirm replacement
            </button>
          </>
        )}

        {/* Step 3: Finish */}
        {step === 3 && (
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-secondary-container flex items-center justify-center mb-lg shadow-lg">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontSize: 48, fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h2 className="font-h1 text-h1 text-primary-container mb-sm">
              Replacement ordered
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xs mb-xl">
              Your new virtual card is ready for use, and your physical card will arrive
              soon.
            </p>

            <div className="w-full bg-white rounded-xl p-md border border-outline-variant/30 shadow-sm space-y-md text-left mb-lg">
              <div className="flex items-start gap-md">
                <div className="bg-secondary-fixed/20 p-sm rounded-lg shrink-0">
                  <span className="material-symbols-outlined text-secondary">
                    local_shipping
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-label-md text-label-md text-secondary uppercase tracking-widest mb-xs">
                    Estimated delivery
                  </p>
                  <p className="font-h3 text-h3 text-primary">
                    {speed === 'standard' ? '5–7 business days' : '1–2 business days'}
                  </p>
                </div>
              </div>
              <div className="h-px bg-outline-variant/20" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-on-surface-variant"
                    style={{ fontSize: 18 }}
                  >
                    receipt
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Reason
                  </span>
                </div>
                <span className="font-label-md text-label-md text-primary">
                  {reasonLabel}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-on-surface-variant"
                    style={{ fontSize: 18 }}
                  >
                    payments
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Total charged
                  </span>
                </div>
                <span className="font-label-md text-label-md text-primary">
                  {formatEUR(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleted}
              className="w-full bg-primary-container text-white h-14 rounded-xl font-h3 text-h3 shadow-lg active:scale-95 transition-all"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => onNotification('Tracking opens once the card is dispatched.')}
              className="mt-md text-primary-container font-label-md text-label-md py-sm hover:underline decoration-secondary-fixed decoration-2 underline-offset-4"
            >
              View tracking details
            </button>
          </div>
        )}
      </main>

      {/* Edit Address modal */}
      {editAddressOpen && (
        <div
          className="fixed inset-0 z-60 flex items-end md:items-center justify-center bg-primary-container/40 backdrop-blur-sm p-md"
          role="dialog"
          aria-modal="true"
          aria-label="Edit delivery address"
        >
          <div className="bg-surface-container-lowest w-full max-w-2xl rounded-[1rem] shadow-[0_20px_48px_rgba(10,37,64,0.2)] overflow-hidden border border-slate-50 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-lg border-b border-surface-container">
              <div>
                <h2 className="font-h2 text-h2 text-primary mb-xs">Shipping details</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Provide the exact delivery location for your new physical card.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditAddressOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-on-surface-variant">
                  close
                </span>
              </button>
            </div>

            <form
              className="p-lg space-y-lg overflow-y-auto"
              onSubmit={e => {
                e.preventDefault();
                setAddress(draftAddress);
                setEditAddressOpen(false);
                onNotification('Delivery address updated.');
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                <div className="md:col-span-2">
                  <label
                    htmlFor="street"
                    className="block font-label-md text-label-md text-on-surface-variant uppercase mb-sm"
                  >
                    Street address
                  </label>
                  <div className="relative">
                    <input
                      id="street"
                      type="text"
                      value={draftAddress.street}
                      onChange={e =>
                        setDraftAddress(prev => ({ ...prev, street: e.target.value }))
                      }
                      placeholder="e.g. 123 Financial District Way"
                      className="w-full h-14 px-md pr-12 rounded-xl border-[1.5px] border-slate-200 focus:border-primary focus:ring-2 focus:ring-secondary/20 bg-white transition-all outline-none font-body-md text-body-md"
                    />
                    <span
                      className="absolute right-4 top-4 text-slate-300 material-symbols-outlined"
                    >
                      home
                    </span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label
                    htmlFor="suite"
                    className="block font-label-md text-label-md text-on-surface-variant uppercase mb-sm"
                  >
                    Apartment / Suite{' '}
                    <span className="normal-case opacity-60">(Optional)</span>
                  </label>
                  <input
                    id="suite"
                    type="text"
                    value={draftAddress.suite}
                    onChange={e =>
                      setDraftAddress(prev => ({ ...prev, suite: e.target.value }))
                    }
                    placeholder="Apt 4B or Suite 500"
                    className="w-full h-14 px-md rounded-xl border-[1.5px] border-slate-200 focus:border-primary focus:ring-2 focus:ring-secondary/20 bg-white transition-all outline-none font-body-md text-body-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="city"
                    className="block font-label-md text-label-md text-on-surface-variant uppercase mb-sm"
                  >
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={draftAddress.city}
                    onChange={e =>
                      setDraftAddress(prev => ({ ...prev, city: e.target.value }))
                    }
                    placeholder="Berlin"
                    className="w-full h-14 px-md rounded-xl border-[1.5px] border-slate-200 focus:border-primary focus:ring-2 focus:ring-secondary/20 bg-white transition-all outline-none font-body-md text-body-md"
                  />
                </div>
                <div className="grid grid-cols-2 gap-md">
                  <div>
                    <label
                      htmlFor="region"
                      className="block font-label-md text-label-md text-on-surface-variant uppercase mb-sm"
                    >
                      Region
                    </label>
                    <input
                      id="region"
                      type="text"
                      value={draftAddress.region}
                      onChange={e =>
                        setDraftAddress(prev => ({ ...prev, region: e.target.value }))
                      }
                      placeholder="BE"
                      className="w-full h-14 px-md rounded-xl border-[1.5px] border-slate-200 focus:border-primary focus:ring-2 focus:ring-secondary/20 bg-white transition-all outline-none font-body-md text-body-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="postal"
                      className="block font-label-md text-label-md text-on-surface-variant uppercase mb-sm"
                    >
                      Postal code
                    </label>
                    <input
                      id="postal"
                      type="text"
                      value={draftAddress.postal}
                      onChange={e =>
                        setDraftAddress(prev => ({ ...prev, postal: e.target.value }))
                      }
                      placeholder="10115"
                      className="w-full h-14 px-md rounded-xl border-[1.5px] border-slate-200 focus:border-primary focus:ring-2 focus:ring-secondary/20 bg-white transition-all outline-none font-body-md text-body-md"
                    />
                  </div>
                </div>
              </div>

              <div className="p-md bg-secondary-container/10 rounded-xl border border-secondary-container/30 flex gap-md">
                <span
                  className="material-symbols-outlined text-secondary shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  info
                </span>
                <p className="font-body-sm text-body-sm text-on-secondary-fixed-variant">
                  <strong>Security note:</strong> Changing your delivery address may require a
                  one-time verification code sent to your registered mobile device.
                </p>
              </div>

              <div className="pt-lg flex flex-col md:flex-row gap-md items-center justify-between border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setEditAddressOpen(false)}
                  className="order-2 md:order-1 text-on-surface-variant hover:text-primary transition-colors font-semibold px-lg py-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    !draftAddress.street.trim() ||
                    !draftAddress.city.trim() ||
                    !draftAddress.postal.trim()
                  }
                  className={
                    'order-1 md:order-2 w-full md:w-auto h-14 px-3xl rounded-xl shadow-lg font-semibold transition-all flex items-center justify-center gap-2 ' +
                    (draftAddress.street.trim() && draftAddress.city.trim() && draftAddress.postal.trim()
                      ? 'bg-primary text-white hover:bg-slate-800 active:scale-[0.98]'
                      : 'bg-surface-container-highest text-outline cursor-not-allowed')
                  }
                >
                  Save address
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
