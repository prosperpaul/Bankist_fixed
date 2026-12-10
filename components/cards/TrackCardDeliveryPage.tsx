'use client';

import type { Card, CardDelivery, DeliveryStage } from '@/lib/types';
import { formatTimer } from '@/lib/format';
import { getDeliveryFor } from '@/lib/data';

interface TrackCardDeliveryPageProps {
  card: Card;
  timer: number;
  initials: string;
  onBack: () => void;
  onMarkDelivered: () => void;
  onNotification: (msg: string) => void;
}

const stageOrder: DeliveryStage[] = [
  'produced',
  'dispatched',
  'in-transit',
  'out-for-delivery',
  'delivered',
];

function formatDateTime(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }) + ' · ' + d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatArrival(d: Date): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (sameDay(d, now)) return `Today, ${time}`;
  if (sameDay(d, tomorrow)) return `Tomorrow, ${time}`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + time;
}

export default function TrackCardDeliveryPage({
  card,
  timer,
  initials,
  onBack,
  onMarkDelivered,
  onNotification,
}: TrackCardDeliveryPageProps) {
  const delivery: CardDelivery = getDeliveryFor(card);
  const currentIndex = stageOrder.indexOf(delivery.currentStage);

  return (
    <div className="bg-surface text-on-surface min-h-screen font-body-md antialiased pb-28">
      {/* Topbar */}
      <header className="bg-white shadow-sm border-b border-slate-100 fixed top-0 w-full z-50">
        <div className="flex items-center justify-between px-4 h-16 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="active:scale-95 transition-all duration-200 text-slate-900 flex items-center justify-center h-10 w-10 rounded-full hover:bg-slate-50"
              aria-label="Back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="font-semibold tracking-widest text-slate-900 uppercase text-sm opacity-60">
              Track Card
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-secondary-container/20 px-3 py-1.5 rounded-full flex items-center gap-2">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontSize: 18 }}
              >
                timer
              </span>
              <span className="font-financial-data text-label-md text-on-secondary-container">
                {formatTimer(timer)}
              </span>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary-container flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Left: Map + Address + Card Info */}
          <div className="lg:col-span-8 flex flex-col gap-gutter">
            {/* Map card */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden">
              <div className="relative h-[360px] w-full bg-surface-container-low overflow-hidden">
                {/* Stylized map background (replaces design's stock image) */}
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle at 20% 30%, #d2e4ff 0%, transparent 40%), ' +
                      'radial-gradient(circle at 80% 70%, #efedf0 0%, transparent 40%), ' +
                      'linear-gradient(135deg, #f5f3f6 0%, #e3e2e5 100%)',
                  }}
                />
                <svg
                  className="absolute inset-0 w-full h-full opacity-30"
                  viewBox="0 0 800 360"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 180 Q 200 120, 400 200 T 800 160"
                    stroke="#74777e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M 50 280 Q 250 240, 450 300 T 800 260"
                    stroke="#74777e"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <path
                    d="M 100 80 L 300 100 L 500 60 L 700 90"
                    stroke="#74777e"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>

                <div className="absolute inset-0 bg-gradient-to-t from-primary-container/20 to-transparent pointer-events-none" />

                {/* Pulse marker */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-12 h-12 bg-secondary-fixed rounded-full animate-ping opacity-25" />
                    <div className="relative bg-white p-2 rounded-full shadow-lg border-2 border-secondary-fixed">
                      <span
                        className="material-symbols-outlined text-secondary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        local_shipping
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 px-3 py-1 bg-primary-container text-white text-xs font-semibold rounded-lg shadow-md">
                    {delivery.currentStage === 'delivered' ? 'Delivered' : 'In Transit'}
                  </div>
                </div>
              </div>

              <div className="p-md flex flex-col md:flex-row items-start md:items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <div className="bg-secondary-fixed/20 p-3 rounded-xl">
                    <span className="material-symbols-outlined text-on-secondary-container">
                      schedule
                    </span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-label-md text-label-md uppercase tracking-widest">
                      Estimated arrival
                    </p>
                    <p className="font-financial-data text-h3 text-on-surface">
                      {formatArrival(delivery.estimatedArrival)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onNotification('Courier support · coming soon.')}
                  className="bg-secondary-fixed text-on-secondary-fixed px-md py-sm rounded-xl font-semibold active:scale-95 transition-all shadow-sm flex items-center gap-2 hover:bg-secondary-fixed-dim"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    support_agent
                  </span>
                  Contact courier
                </button>
              </div>
            </div>

            {/* Address + Card Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              <div className="bg-surface-container-lowest p-md rounded-xl shadow-sm border border-outline-variant">
                <div className="flex items-center gap-2 mb-md text-on-surface-variant">
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    location_on
                  </span>
                  <span className="font-label-md text-label-md uppercase tracking-widest">
                    Delivery address
                  </span>
                </div>
                <p className="font-h3 text-h3 text-on-surface">{delivery.recipient}</p>
                <p className="font-body-md text-body-md text-on-surface-variant mt-sm">
                  {delivery.addressLine1}
                  <br />
                  {delivery.addressLine2}
                </p>
                <div className="mt-md pt-md border-t border-outline-variant flex items-center justify-between">
                  <span className="text-body-sm text-on-surface-variant">
                    {delivery.addressType}
                  </span>
                  <button
                    onClick={() => onNotification('Change address · coming soon.')}
                    className="text-secondary font-semibold text-body-sm hover:underline"
                  >
                    Change
                  </button>
                </div>
              </div>

              <div className="bg-primary-container p-md rounded-xl shadow-sm relative overflow-hidden">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-secondary-fixed opacity-10 rounded-full blur-3xl" />
                <div className="flex items-center gap-2 mb-md text-on-primary-container">
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    credit_card
                  </span>
                  <span className="font-label-md text-label-md uppercase tracking-widest">
                    Card details
                  </span>
                </div>
                <p className="font-h3 text-h3 text-white">{card.brandName}</p>
                <p className="font-financial-data text-financial-data text-on-primary-container mt-sm tracking-widest">
                  {card.maskedPan}
                </p>
                <div className="mt-md pt-md border-t border-white/10 flex items-center gap-2">
                  <div className="px-2 py-1 bg-white/10 rounded-md">
                    <span className="text-[10px] text-white font-bold tracking-tighter">VISA</span>
                  </div>
                  <span className="text-body-sm text-on-primary-container">
                    Platinum tier
                  </span>
                </div>
              </div>
            </div>

            {delivery.currentStage !== 'delivered' && (
              <button
                onClick={onMarkDelivered}
                className="mt-sm bg-primary-container text-white px-lg py-md rounded-xl font-h3 text-h3 hover:opacity-90 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">inventory_2</span>
                Simulate delivery (demo)
              </button>
            )}
          </div>

          {/* Right: Timeline */}
          <div className="lg:col-span-4">
            <div className="bg-surface-container-lowest p-md rounded-xl shadow-sm border border-outline-variant lg:sticky lg:top-24">
              <h2 className="font-h2 text-h2 text-on-surface mb-xl">Tracking status</h2>
              <div className="space-y-0">
                {delivery.events.map((event, i) => {
                  const eventIndex = stageOrder.indexOf(event.stage);
                  const isCompleted = eventIndex < currentIndex;
                  const isCurrent = eventIndex === currentIndex;
                  const isLast = i === delivery.events.length - 1;

                  return (
                    <div key={event.id} className="relative flex gap-4 pb-10 last:pb-0">
                      {!isLast && (
                        <div
                          className={
                            'absolute left-4 top-10 w-0.5 h-full ' +
                            (isCompleted ? 'bg-secondary-fixed' : 'bg-outline-variant')
                          }
                        />
                      )}
                      <div
                        className={
                          'relative z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-sm shrink-0 ' +
                          (isCompleted
                            ? 'bg-secondary-fixed'
                            : isCurrent
                              ? 'border-2 border-secondary-fixed bg-white ring-4 ring-secondary-fixed/20'
                              : 'border-2 border-outline-variant bg-surface-container-low')
                        }
                      >
                        {isCompleted ? (
                          <span
                            className="material-symbols-outlined text-on-secondary-fixed"
                            style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}
                          >
                            check
                          </span>
                        ) : isCurrent ? (
                          <span
                            className="material-symbols-outlined text-secondary animate-pulse"
                            style={{ fontSize: 20 }}
                          >
                            local_shipping
                          </span>
                        ) : (
                          <span
                            className="material-symbols-outlined text-outline"
                            style={{ fontSize: 20 }}
                          >
                            home
                          </span>
                        )}
                      </div>
                      <div>
                        <h4
                          className={
                            'font-h3 text-h3 ' +
                            (isCurrent
                              ? 'text-secondary'
                              : isCompleted
                                ? 'text-on-surface'
                                : 'text-outline')
                          }
                        >
                          {event.title}
                        </h4>
                        <p className="text-body-sm text-body-sm text-on-surface-variant">
                          {isCompleted || isCurrent ? formatDateTime(event.timestamp) : 'Pending'}
                        </p>
                        <p className="text-body-sm text-body-sm text-on-surface-variant mt-sm">
                          {event.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-xl p-md bg-surface-container rounded-xl border border-dashed border-outline-variant">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-secondary">info</span>
                  <p className="text-body-sm text-on-surface-variant italic">
                    Signature will be required upon delivery for security purposes. Please
                    ensure someone is present at the address.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FAB: help */}
      <button
        onClick={() => onNotification('Help center · coming soon.')}
        className="fixed right-6 bottom-24 md:bottom-8 bg-primary-container text-white h-14 w-14 rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-all hover:bg-primary"
        aria-label="Help"
      >
        <span className="material-symbols-outlined">help_outline</span>
      </button>

      {/* Bottom nav (mobile) */}
      <nav className="md:hidden bg-white/80 backdrop-blur-md fixed bottom-0 left-0 w-full z-50 border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.04)] h-20 px-2 flex justify-around items-center">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-emerald-600 bg-emerald-50/50 rounded-xl px-3 py-1 active:scale-90 transition-transform duration-150">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            credit_card
          </span>
          <span className="text-[11px] font-medium">Cards</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">chat_bubble</span>
          <span className="text-[11px] font-medium">Support</span>
        </button>
      </nav>
    </div>
  );
}
