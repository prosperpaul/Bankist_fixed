'use client';

import { useMemo, useState } from 'react';
import type { Account } from '@/lib/types';
import { deriveSubAccounts } from '@/lib/data';
import { formatEUR } from '@/lib/format';
import Step1SelectAccounts from './Step1SelectAccounts';
import Step2Details from './Step2Details';
import Step3Review from './Step3Review';
import PinPadOverlay from './PinPadOverlay';
import SuccessReceipt from './SuccessReceipt';

interface TransferPageProps {
  currentAccount: Account;
  accounts: Account[];
  onBack: () => void;
  onSubmit: (data: { to: string; amount: number }) => void;
  onNotification: (message: string) => void;
}

type Step = 1 | 2 | 3;

export default function TransferPage({
  currentAccount,
  accounts,
  onBack,
  onSubmit,
  onNotification,
}: TransferPageProps) {
  const subAccounts = useMemo(() => deriveSubAccounts(currentAccount), [currentAccount]);
  const recipients = useMemo(
    () => accounts.filter(a => a.username !== currentAccount.username),
    [accounts, currentAccount.username]
  );

  const [step, setStep] = useState<Step>(1);
  const [fromIban, setFromIban] = useState<string | null>(subAccounts[0]?.iban ?? null);
  const [toUsername, setToUsername] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fromAccount = subAccounts.find(s => s.iban === fromIban) ?? subAccounts[0];
  const toRecipient = recipients.find(r => r.username === toUsername) ?? null;
  const amountNum = Number(amount) || 0;

  const handleConfirm = () => setShowPin(true);

  const handlePinSuccess = () => {
    setShowPin(false);
    if (!toRecipient) return;
    onSubmit({ to: toRecipient.username, amount: amountNum });
    setShowSuccess(true);
  };

  const handleDone = () => {
    setShowSuccess(false);
    onBack();
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen antialiased pb-40">
      {/* Topbar */}
      <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-200 shadow-sm h-16 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="active:scale-95 duration-150 p-2 hover:bg-slate-50 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg tracking-tight text-slate-900">Transfer</h1>
        </div>
        <button
          className="active:scale-95 duration-150 p-2 hover:bg-slate-50 rounded-full"
          aria-label="Help"
        >
          <span className="material-symbols-outlined text-slate-900">help_outline</span>
        </button>
      </header>

      <main className="pt-24 px-4 max-w-7xl mx-auto">
        {step === 1 && (
          <Step1SelectAccounts
            subAccounts={subAccounts}
            recipients={recipients}
            selectedFrom={fromIban}
            selectedTo={toUsername}
            onSelectFrom={setFromIban}
            onSelectTo={setToUsername}
            onContinue={() => setStep(2)}
          />
        )}

        {step === 2 && fromAccount && toRecipient && (
          <Step2Details
            fromAccount={fromAccount}
            toRecipient={toRecipient}
            amount={amount}
            note={note}
            onAmountChange={setAmount}
            onNoteChange={setNote}
            onCancel={() => setStep(1)}
            onReview={() => setStep(3)}
          />
        )}

        {step === 3 && fromAccount && toRecipient && (
          <Step3Review
            fromAccount={fromAccount}
            toRecipient={toRecipient}
            amount={amountNum}
            note={note}
            onEdit={() => setStep(2)}
            onConfirm={handleConfirm}
          />
        )}
      </main>

      <PinPadOverlay
        open={showPin}
        subtitle={`Confirm this transfer of ${formatEUR(amountNum)}`}
        expectedPin={currentAccount.pin}
        onCancel={() => setShowPin(false)}
        onSuccess={handlePinSuccess}
        onError={onNotification}
      />

      {showSuccess && toRecipient && (
        <SuccessReceipt
          recipientName={toRecipient.owner}
          amount={amountNum}
          onDone={handleDone}
        />
      )}
    </div>
  );
}
