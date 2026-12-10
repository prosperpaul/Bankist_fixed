'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';

interface NotificationsPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

type Channel = 'push' | 'email' | 'sms';

interface TxAlert {
  id: string;
  title: string;
  description: string;
  channels: Record<Channel, boolean>;
}

const initialTxAlerts: TxAlert[] = [
  {
    id: 'large',
    title: 'Large transfers',
    description: 'When a transaction exceeds €500.00',
    channels: { push: true, email: true, sms: false },
  },
  {
    id: 'atm',
    title: 'ATM withdrawals',
    description: 'Alert for every cash withdrawal',
    channels: { push: true, email: false, sms: true },
  },
  {
    id: 'low',
    title: 'Low balance alerts',
    description: 'When balance drops below €100.00',
    channels: { push: true, email: true, sms: false },
  },
];

interface SecToggle {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  required?: boolean;
}

const initialSecurity: SecToggle[] = [
  {
    id: 'suspicious',
    title: 'Suspicious activity',
    description: 'Immediate alerts for flagged logins',
    enabled: true,
    required: true,
  },
  {
    id: 'logins',
    title: 'New logins',
    description: 'Alert for logins on new devices',
    enabled: true,
  },
  {
    id: 'pin',
    title: 'PIN changes',
    description: 'Notification when security credentials update',
    enabled: true,
  },
];

interface OfferToggle {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

const initialOffers: OfferToggle[] = [
  {
    id: 'marketing',
    title: 'Marketing emails',
    description: 'New product updates and newsletters',
    enabled: false,
  },
  {
    id: 'partners',
    title: 'Partner rewards',
    description: 'Exclusive deals from our curated partners',
    enabled: true,
  },
  {
    id: 'announcements',
    title: 'Product announcements',
    description: 'Be the first to hear about new Bankist features',
    enabled: false,
  },
];

function serialize(
  tx: TxAlert[],
  sec: SecToggle[],
  off: OfferToggle[]
): string {
  return JSON.stringify({
    tx: tx.map(t => ({ id: t.id, c: t.channels })),
    sec: sec.map(s => ({ id: s.id, e: s.enabled })),
    off: off.map(o => ({ id: o.id, e: o.enabled })),
  });
}

export default function NotificationsPage({
  onBack,
  onNotification,
}: NotificationsPageProps) {
  const [savedState, setSavedState] = useState(() =>
    serialize(initialTxAlerts, initialSecurity, initialOffers)
  );
  const [txAlerts, setTxAlerts] = useState<TxAlert[]>(initialTxAlerts);
  const [security, setSecurity] = useState<SecToggle[]>(initialSecurity);
  const [offers, setOffers] = useState<OfferToggle[]>(initialOffers);

  const dirty = serialize(txAlerts, security, offers) !== savedState;

  const toggleChannel = (id: string, ch: Channel) => {
    setTxAlerts(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, channels: { ...t.channels, [ch]: !t.channels[ch] } }
          : t
      )
    );
  };

  const toggleSecurity = (id: string) => {
    setSecurity(prev =>
      prev.map(s =>
        s.id === id && !s.required ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const toggleOffer = (id: string) => {
    setOffers(prev =>
      prev.map(o => (o.id === id ? { ...o, enabled: !o.enabled } : o))
    );
  };

  const handleSave = () => {
    setSavedState(serialize(txAlerts, security, offers));
    onNotification('Notification preferences saved.');
  };

  const handleDiscard = () => {
    const parsed = JSON.parse(savedState);
    setTxAlerts(
      initialTxAlerts.map((t, i) => ({ ...t, channels: parsed.tx[i].c }))
    );
    setSecurity(
      initialSecurity.map((s, i) => ({ ...s, enabled: parsed.sec[i].e }))
    );
    setOffers(
      initialOffers.map((o, i) => ({ ...o, enabled: parsed.off[i].e }))
    );
  };

  const checkboxClass =
    'w-6 h-6 rounded-md text-secondary border-outline-variant focus:ring-secondary-container accent-secondary';

  return (
    <div className="bg-surface text-on-surface min-h-screen antialiased pb-28">
      {/* TopAppBar */}
      <header className="bg-white border-b border-slate-100 shadow-sm flex items-center justify-between px-4 h-16 w-full sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="active:scale-95 transition-all duration-200 hover:bg-slate-50 p-2 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="text-slate-900 font-semibold tracking-tight text-xl">
            Notifications
          </h1>
        </div>
        <span className="text-xs font-label-md font-semibold text-on-primary-container px-3 py-1 bg-surface-container-high rounded-full">
          Bankist
        </span>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-margin pt-sm pb-2xl">
        <div className="mt-8 mb-xl">
          <h2 className="font-h1 text-h1 text-primary-container">
            Notification preferences
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-sm">
            Control how and when we contact you about your account activity and security.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Banking & Transactions — matrix */}
          <section className="lg:col-span-12">
            <div className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden">
              <div className="p-lg border-b border-outline-variant flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary-container">
                    payments
                  </span>
                </div>
                <div>
                  <h3 className="font-h3 text-h3 text-primary-container">
                    Banking &amp; Transactions
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Stay updated on your spending and balance movements.
                  </p>
                </div>
              </div>

              <div className="hidden md:grid grid-cols-12 px-lg py-sm bg-surface-container-low font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                <div className="col-span-6">Alert type</div>
                <div className="col-span-2 text-center">Push</div>
                <div className="col-span-2 text-center">Email</div>
                <div className="col-span-2 text-center">SMS</div>
              </div>

              {txAlerts.map((alert, i) => {
                const isLast = i === txAlerts.length - 1;
                return (
                  <div
                    key={alert.id}
                    className={
                      'grid grid-cols-1 md:grid-cols-12 items-center px-lg py-md hover:bg-surface-bright transition-colors ' +
                      (!isLast ? 'border-b border-outline-variant' : '')
                    }
                  >
                    <div className="md:col-span-6 mb-md md:mb-0">
                      <p className="font-financial-data text-financial-data text-primary-container">
                        {alert.title}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {alert.description}
                      </p>
                    </div>
                    {(['push', 'email', 'sms'] as Channel[]).map(ch => (
                      <div
                        key={ch}
                        className="md:col-span-2 flex md:justify-center items-center justify-between md:block py-1 md:py-0"
                      >
                        <span className="md:hidden text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">
                          {ch}
                        </span>
                        <input
                          type="checkbox"
                          checked={alert.channels[ch]}
                          onChange={() => toggleChannel(alert.id, ch)}
                          className={checkboxClass}
                          aria-label={`${alert.title} — ${ch}`}
                        />
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Security & Privacy */}
          <section className="lg:col-span-7">
            <div className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden h-full">
              <div className="p-lg border-b border-outline-variant flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-on-error-container"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified_user
                  </span>
                </div>
                <div>
                  <h3 className="font-h3 text-h3 text-primary-container">
                    Security &amp; Privacy
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Essential alerts to keep your account safe.
                  </p>
                </div>
              </div>
              <div className="p-lg space-y-md">
                {security.map(s => {
                  const locked = s.required;
                  const enabled = s.enabled;
                  return (
                    <div
                      key={s.id}
                      className={
                        'flex items-center justify-between p-md rounded-xl gap-md ' +
                        (locked
                          ? 'bg-surface-container'
                          : 'border border-outline-variant hover:bg-surface-bright')
                      }
                    >
                      <div className="min-w-0">
                        <p className="font-financial-data text-financial-data text-primary-container">
                          {s.title}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {s.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-sm shrink-0">
                        {locked && (
                          <span className="text-[10px] font-bold text-on-primary-container bg-primary-fixed-dim px-2 py-0.5 rounded uppercase">
                            Required
                          </span>
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          onClick={() => toggleSecurity(s.id)}
                          disabled={locked}
                          className={
                            'w-12 h-6 rounded-full relative transition-colors ' +
                            (enabled ? 'bg-secondary' : 'bg-slate-200') +
                            (locked ? ' cursor-not-allowed opacity-90' : ' cursor-pointer')
                          }
                        >
                          <span
                            className={
                              'absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ' +
                              (enabled ? 'left-[26px]' : 'left-0.5')
                            }
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Offers & Promotions */}
          <section className="lg:col-span-5">
            <div className="bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] overflow-hidden h-full">
              <div className="p-lg border-b border-outline-variant flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-tertiary-fixed">
                    celebration
                  </span>
                </div>
                <div>
                  <h3 className="font-h3 text-h3 text-primary-container">
                    Offers &amp; Promotions
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Personalized rewards and product news.
                  </p>
                </div>
              </div>
              <div className="p-lg space-y-md">
                {offers.map(o => (
                  <label
                    key={o.id}
                    className="flex items-start gap-md p-md rounded-xl hover:bg-secondary-container/10 transition-colors cursor-pointer group border border-transparent hover:border-secondary"
                  >
                    <input
                      type="checkbox"
                      checked={o.enabled}
                      onChange={() => toggleOffer(o.id)}
                      className="mt-1 w-5 h-5 rounded text-secondary border-outline-variant focus:ring-secondary-container accent-secondary"
                    />
                    <div>
                      <p className="font-financial-data text-financial-data text-primary-container group-hover:text-secondary transition-colors">
                        {o.title}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {o.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Save bar */}
        <div
          className={
            'mt-xl flex flex-col md:flex-row gap-md items-center justify-between p-lg rounded-2xl transition-colors ' +
            (dirty ? 'bg-primary-container text-white' : 'bg-surface-container text-on-surface-variant')
          }
        >
          <div>
            <p className={'font-h3 text-h3 ' + (dirty ? 'text-white' : 'text-on-surface')}>
              {dirty ? 'Save your preferences?' : 'No unsaved changes'}
            </p>
            <p className={dirty ? 'font-body-sm text-body-sm text-on-primary-container' : 'font-body-sm text-body-sm'}>
              {dirty
                ? 'Changes will take effect across all your devices immediately.'
                : 'Toggle anything above to enable saving.'}
            </p>
          </div>
          <div className="flex gap-md w-full md:w-auto">
            <button
              type="button"
              onClick={handleDiscard}
              disabled={!dirty}
              className={
                'flex-1 md:flex-none px-xl py-md rounded-xl font-financial-data text-financial-data transition-all active:scale-95 ' +
                (dirty
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-white/60 text-outline cursor-not-allowed')
              }
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty}
              className={
                'flex-1 md:flex-none px-xl py-md rounded-xl font-bold transition-all active:scale-95 ' +
                (dirty
                  ? 'bg-secondary text-white shadow-lg shadow-secondary/20 hover:brightness-110'
                  : 'bg-white text-outline cursor-not-allowed')
              }
            >
              Save changes
            </button>
          </div>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-white/90 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150"
        >
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[11px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">sync_alt</span>
          <span className="text-[11px] font-medium">Transfers</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">credit_card</span>
          <span className="text-[11px] font-medium">Cards</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 active:scale-90 transition-transform duration-150">
          <span className="material-symbols-outlined">support_agent</span>
          <span className="text-[11px] font-medium">Support</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container bg-secondary-fixed/30 rounded-xl px-3 py-1.5 active:scale-90 transition-transform duration-150">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            settings
          </span>
          <span className="text-[11px] font-medium">Settings</span>
        </button>
      </nav>
    </div>
  );
}
