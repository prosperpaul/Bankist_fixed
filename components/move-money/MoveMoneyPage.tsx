'use client';

import { useCallback, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, RefreshCw, Receipt, type LucideIcon } from 'lucide-react';

import type { Account, Contact } from '@/lib/types';
import { contacts as allContacts, deriveSubAccounts, getActivity } from '@/lib/data';
import { useIsDesktop } from '@/lib/useIsDesktop';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { Toast, useToast } from '@/components/ui/Toast';
import AmountStep from './AmountStep';
import RecipientStep from './RecipientStep';
import ReviewStep, { type PasscodeResult } from './ReviewStep';
import SentStep from './SentStep';
import { NewRecipientSheet, RequestSheet } from './Sheets';
import MoveMoneyDesktop, { type Draft } from './MoveMoneyDesktop';
import ScheduledList from './ScheduledList';
import { Avatar, DAILY_TRANSFER_LIMIT, STROKE, feeFor, firstName, sentToday } from './shared';

export type SentTransfer = { to: Contact; amount: number; fee: number; note: string; reference: string };

type Step =
  | { kind: 'hub' }
  | { kind: 'recipient' }
  | { kind: 'amount'; to: Contact; amount?: number; note?: string }
  | { kind: 'review'; to: Contact; amount: number; note: string }
  | { kind: 'sent'; transfer: SentTransfer; at: Date };

function newReference() {
  return `BK-${String(Math.floor(Math.random() * 1e10)).padStart(10, '0')}`;
}

/** Move money: hub, then Send money → amount → review → sent. */
export default function MoveMoneyPage({
  currentAccount,
  timer = 300,
  onNavigate,
  onSend,
  startAt = 'hub',
  previewStep,
}: {
  currentAccount: Account;
  timer?: number;
  onNavigate: (target: NavTarget) => void;
  /** Called once the passcode is approved. Should move the money. */
  onSend: (t: SentTransfer) => void;
  /** Open on the hub, or straight on "Send money". */
  startAt?: 'hub' | 'recipient';
  /** Preview only: open a later step with a sample transfer to the first contact. */
  previewStep?: 'amount' | 'review' | 'sent';
}) {
  const [step, setStep] = useState<Step>(() => {
    const to = allContacts.find(c => c.username !== currentAccount.username) ?? allContacts[0];
    const sample = { to, amount: 25_000, note: 'Dinner split' };
    if (previewStep === 'amount') return { kind: 'amount', ...sample };
    if (previewStep === 'review') return { kind: 'review', ...sample };
    if (previewStep === 'sent')
      return { kind: 'sent', at: new Date(), transfer: { ...sample, fee: 0, reference: 'BK-0883920145' } };
    return { kind: startAt };
  });
  const [newRecipientTab, setNewRecipientTab] = useState<'bankist' | 'bank' | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [autopay, setAutopay] = useState<Record<string, boolean>>({ rent: true, power: true });
  const { toast, show, clear } = useToast();
  const desktop = useIsDesktop();
  // The desktop form keeps what was typed if you come back from review.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newRecipient, setNewRecipient] = useState<Contact | null>(null);

  const people = useMemo(() => allContacts.filter(c => c.username !== currentAccount.username), [currentAccount.username]);
  const checking = deriveSubAccounts(currentAccount)[0];
  const fromLabel = `Current •••• ${checking?.iban.slice(-4) ?? '4412'}`;
  const activity = useMemo(() => getActivity(currentAccount), [currentAccount]);
  const usedToday = sentToday(activity);
  const remainingToday = Math.max(0, DAILY_TRANSFER_LIMIT - usedToday);

  const toggleAutopay = (id: string, name: string, on: boolean) => {
    setAutopay(a => ({ ...a, [id]: on }));
    show(on ? `Auto-pay back on for ${name}` : `Auto-pay paused for ${name}`);
  };

  // Demo accounts know their passcode; real logins ask the server.
  const checkPasscode = useCallback(
    async (pin: string): Promise<PasscodeResult> => {
      if (currentAccount.pin) {
        return pin === String(currentAccount.pin).padStart(4, '0')
          ? { ok: true }
          : { ok: false, message: "That passcode doesn't match." };
      }
      try {
        const res = await fetch('/api/auth/verify-pin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin }),
        });
        const data = await res.json().catch(() => null);
        if (data?.ok) return { ok: true };
        if (data?.locked) return { ok: false, locked: true, message: 'Too many tries. Wait 5 minutes and try again.' };
        if (res.status === 401 && data?.attemptsLeft !== undefined) {
          return { ok: false, message: `That passcode doesn't match. ${data.attemptsLeft} left.` };
        }
        return { ok: false, message: "We couldn't check your passcode. Try again." };
      } catch {
        return { ok: false, message: 'No connection. Try again.' };
      }
    },
    [currentAccount.pin],
  );

  const pickRecipient = (to: Contact) => {
    setNewRecipientTab(null);
    if (desktop && step.kind === 'hub') {
      // Desktop: fill the form on the same page instead of opening a new step.
      setNewRecipient(to);
      return;
    }
    setStep({ kind: 'amount', to });
  };

  // ---- Flow steps (full screen, no bottom bar) ----
  if (step.kind !== 'hub') {
    return (
      <div className="min-h-screen bg-canvas font-sans text-ink">
        {step.kind === 'recipient' && (
          <RecipientStep
            contacts={people}
            onBack={() => (startAt === 'recipient' ? onNavigate('home') : setStep({ kind: 'hub' }))}
            onPick={pickRecipient}
            onNewRecipient={tab => setNewRecipientTab(tab)}
          />
        )}
        {step.kind === 'amount' && (
          <AmountStep
            key={step.to.name}
            to={step.to}
            balance={currentAccount.balance}
            remainingToday={remainingToday}
            initialAmount={step.amount}
            initialNote={step.note}
            onBack={() => setStep({ kind: 'recipient' })}
            onContinue={(amount, note) => setStep({ kind: 'review', to: step.to, amount, note })}
          />
        )}
        {step.kind === 'review' && (
          <ReviewStep
            to={step.to}
            amount={step.amount}
            fee={feeFor(step.to, step.amount)}
            note={step.note}
            fromLabel={fromLabel}
            onBack={() => {
              if (desktop) {
                setDraft({ to: step.to, amount: step.amount, note: step.note });
                setStep({ kind: 'hub' });
              } else setStep({ kind: 'amount', to: step.to, amount: step.amount, note: step.note });
            }}
            checkPasscode={checkPasscode}
            onConfirmed={() => {
              const transfer: SentTransfer = {
                to: step.to,
                amount: step.amount,
                fee: feeFor(step.to, step.amount),
                note: step.note,
                reference: newReference(),
              };
              onSend(transfer);
              setStep({ kind: 'sent', transfer, at: new Date() });
            }}
          />
        )}
        {step.kind === 'sent' && (
          <SentStep
            {...step.transfer}
            sentAt={step.at}
            fromLabel={fromLabel}
            onDone={() => onNavigate('home')}
            onToast={show}
          />
        )}

        {newRecipientTab && (
          <NewRecipientSheet
            initialTab={newRecipientTab}
            selfUsername={currentAccount.username}
            onClose={() => setNewRecipientTab(null)}
            onPick={pickRecipient}
          />
        )}
        <Toast toast={toast} onClose={clear} />
      </div>
    );
  }

  // ---- Hub ----
  const tiles: { title: string; text: string; icon: LucideIcon; primary?: boolean; onClick: () => void }[] = [
    { title: 'Send money', text: 'Bankist and other banks', icon: ArrowUp, primary: true, onClick: () => setStep({ kind: 'recipient' }) },
    { title: 'Request money', text: 'Share a payment link', icon: ArrowDown, onClick: () => setRequestOpen(true) },
    { title: 'Pay bills', text: 'Utilities and airtime', icon: Receipt, onClick: () => show('Paying bills is coming soon') },
    { title: 'Exchange', text: 'NGN, USD, GBP', icon: RefreshCw, onClick: () => show('Exchange is coming soon') },
  ];

  return (
    <div className="min-h-screen bg-canvas pb-32 font-sans text-ink lg:pb-12 lg:pl-64">
      <AppHeader
        ownerName={currentAccount.owner}
        title="Move money"
        onBell={() => show('You have no new notifications')}
        onNavigate={target => (target === 'transfer' ? setStep({ kind: 'hub' }) : onNavigate(target))}
      />

      {desktop ? (
        <MoveMoneyDesktop
          key={newRecipient?.name ?? draft?.to.name ?? 'form'}
          people={people}
          balance={currentAccount.balance}
          fromLabel={fromLabel}
          usedToday={usedToday}
          activity={activity}
          draft={newRecipient ? { to: newRecipient, amount: draft?.amount ?? 0, note: draft?.note ?? '' } : draft}
          autopay={autopay}
          onToggleAutopay={toggleAutopay}
          onReview={d => {
            setDraft(d);
            setNewRecipient(null);
            setStep({ kind: 'review', ...d });
          }}
          onNewRecipient={() => setNewRecipientTab('bankist')}
          onRequest={() => setRequestOpen(true)}
          onSoon={what => show(`${what} is coming soon`)}
          onSeeAll={() => onNavigate('transactions')}
        />
      ) : (
      <main className="mx-auto max-w-[28rem] px-4 pt-5">
        <h1 className="sr-only">Move money</h1>
        <div className="grid grid-cols-2 gap-3">
          {tiles.map((t, i) => {
            const Icon = t.icon;
            return (
              <button
                key={t.title}
                type="button"
                onClick={t.onClick}
                className="tw-enter group flex min-h-[140px] flex-col justify-between rounded-2xl border border-line bg-card p-4 text-left outline-none transition duration-150 hover:-translate-y-0.5 hover:border-teal/40 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${t.primary ? 'bg-saffron text-ink' : 'bg-surface-container text-teal'}`}
                >
                  <Icon size={24} strokeWidth={STROKE} />
                </span>
                <span>
                  <span className="block text-label-lg text-ink">{t.title}</span>
                  <span className="block text-body-md text-ink-muted">{t.text}</span>
                </span>
              </button>
            );
          })}
        </div>

        <section className="tw-enter mt-8" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-headline-sm text-ink">Recent recipients</h2>
            <button type="button" onClick={() => setStep({ kind: 'recipient' })} className="min-h-[44px] px-1 text-label-lg text-teal hover:underline">
              See all
            </button>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto hide-scrollbar">
            {people.slice(0, 4).map(c => (
              <button
                key={c.name}
                type="button"
                onClick={() => pickRecipient(c)}
                className="group flex w-20 shrink-0 flex-col items-center gap-2 rounded-2xl py-2 outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <span className="transition group-hover:-translate-y-0.5 group-active:scale-95">
                  <Avatar name={c.name} size="lg" />
                </span>
                <span className="w-full text-center text-body-md leading-tight text-ink">
                  {firstName(c.name)}
                  <span className="block truncate text-ink-muted">{c.name.split(' ').slice(-1)[0]}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="tw-enter mt-8" style={{ animationDelay: '260ms' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-headline-sm text-ink">Scheduled and recurring</h2>
            <button type="button" onClick={() => show('Managing scheduled payments is coming soon')} className="min-h-[44px] px-1 text-label-lg text-teal hover:underline">
              Manage
            </button>
          </div>
          <div className="mt-2">
            <ScheduledList autopay={autopay} onToggle={toggleAutopay} />
          </div>
        </section>
      </main>
      )}

      <AppNav active="transfer" ownerName={currentAccount.owner} timer={timer} onNavigate={target => (target === 'transfer' ? setStep({ kind: 'hub' }) : onNavigate(target))} />

      {newRecipientTab && (
        <NewRecipientSheet
          initialTab={newRecipientTab}
          selfUsername={currentAccount.username}
          onClose={() => setNewRecipientTab(null)}
          onPick={pickRecipient}
        />
      )}
      {requestOpen && <RequestSheet username={currentAccount.username} onClose={() => setRequestOpen(false)} onToast={show} />}
      <Toast toast={toast} onClose={clear} />
    </div>
  );
}
