'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import { formatEUR } from '@/lib/format';
import { calculateAmortization } from '@/lib/loan';
import Step1Configure from './Step1Configure';

interface LoanApplyPageProps {
  currentAccount: Account;
  onBack: () => void;
  onSubmit: (data: { amount: number }) => void;
  onNotification: (message: string) => void;
}

type Step = 1 | 2 | 3;

const LOAN_RATE = 5.25;

const steps = [
  { n: 1, label: 'Configure' },
  { n: 2, label: 'Details' },
  { n: 3, label: 'Confirm' },
] as const;

function Stepper({ current }: { current: Step }) {
  const pct = ((current - 1) / (steps.length - 1)) * 100;
  return (
    <div className="mb-12 max-w-2xl mx-auto">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-surface-container-highest z-0" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-primary-container z-0 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
        {steps.map(s => {
          const active = s.n === current;
          const done = s.n < current;
          return (
            <div key={s.n} className="relative z-10 flex flex-col items-center">
              <div
                className={
                  'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ' +
                  (active || done
                    ? 'bg-primary-container text-white'
                    : 'bg-surface-container-highest text-on-surface-variant')
                }
              >
                {done ? (
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    check
                  </span>
                ) : (
                  s.n
                )}
              </div>
              <span
                className={
                  'mt-2 font-label-md text-label-md ' +
                  (active || done ? 'text-primary-container' : 'text-on-surface-variant')
                }
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function LoanApplyPage({
  currentAccount,
  onBack,
  onSubmit,
  onNotification,
}: LoanApplyPageProps) {
  const [step, setStep] = useState<Step>(1);
  const [amount, setAmount] = useState(25000);
  const [termMonths, setTermMonths] = useState(36);
  const [purpose, setPurpose] = useState('home-renovation');
  const [employment, setEmployment] = useState('employed');

  const { monthlyPayment, totalRepayment, totalInterest } = calculateAmortization(
    amount,
    LOAN_RATE,
    termMonths
  );

  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleSubmit = () => {
    onSubmit({ amount });
    onNotification(`Loan approved! ${formatEUR(amount)} credited.`);
    onBack();
  };

  return (
    <div className="bg-background text-on-surface min-h-screen pb-24 md:pb-12">
      {/* Topbar */}
      <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-100 shadow-sm">
        <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center font-semibold text-xs">
              {initials}
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tighter">
              Loan Center
            </h1>
          </div>
          <button
            className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95 duration-150"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-slate-900">notifications</span>
          </button>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <Stepper current={step} />

        {step === 1 && (
          <Step1Configure
            amount={amount}
            termMonths={termMonths}
            rate={LOAN_RATE}
            onAmountChange={setAmount}
            onTermChange={setTermMonths}
            onContinue={() => setStep(2)}
            onSaveDraft={() => onNotification('Draft saved.')}
          />
        )}

        {step === 2 && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-surface-container-lowest p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
              <div className="mb-lg">
                <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                  Step 2 of 3
                </p>
                <h2 className="font-h2 text-h2 text-primary mt-1">
                  A few details about you
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  This step&apos;s full design is coming. Minimal form shown so the application
                  can complete.
                </p>
              </div>

              <div className="space-y-lg">
                <div>
                  <label
                    htmlFor="loan-purpose"
                    className="block font-label-md text-label-md text-on-surface-variant mb-2 uppercase tracking-wider"
                  >
                    Loan purpose
                  </label>
                  <select
                    id="loan-purpose"
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white border-[1.5px] border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-container focus:border-primary-container transition-all"
                  >
                    <option value="home-renovation">Home renovation</option>
                    <option value="debt-consolidation">Debt consolidation</option>
                    <option value="vehicle">Vehicle purchase</option>
                    <option value="education">Education</option>
                    <option value="medical">Medical expenses</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="employment"
                    className="block font-label-md text-label-md text-on-surface-variant mb-2 uppercase tracking-wider"
                  >
                    Employment status
                  </label>
                  <select
                    id="employment"
                    value={employment}
                    onChange={e => setEmployment(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white border-[1.5px] border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-container focus:border-primary-container transition-all"
                  >
                    <option value="employed">Employed full-time</option>
                    <option value="self-employed">Self-employed</option>
                    <option value="part-time">Employed part-time</option>
                    <option value="retired">Retired</option>
                    <option value="student">Student</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-xl">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-8 py-4 rounded-xl border-[1.5px] border-slate-200 text-primary font-h3 text-h3 hover:bg-slate-50 transition-all"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 bg-primary text-white py-4 px-8 rounded-xl font-h3 text-h3 hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  Continue to Review
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-lg">
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                Step 3 of 3
              </p>
              <h2 className="font-h1 text-h1 text-primary mt-1">Review &amp; Confirm</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Verify your loan application before submitting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-lg">
              <div className="md:col-span-2 bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
                <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                  Loan amount
                </p>
                <h3 className="font-display text-display text-primary mt-xs">
                  {formatEUR(amount)}
                </h3>
                <div className="flex items-center gap-2 px-3 py-2 bg-surface-container-low rounded-lg w-fit mt-md">
                  <span
                    className="material-symbols-outlined text-secondary"
                    style={{ fontSize: 16 }}
                  >
                    verified
                  </span>
                  <p className="font-body-sm text-body-sm text-secondary font-medium">
                    {LOAN_RATE.toFixed(2)}% fixed APR · {termMonths} months
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
                <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                  Monthly payment
                </p>
                <p className="font-h2 text-h2 text-primary mt-1">
                  {formatEUR(monthlyPayment)}
                </p>
              </div>
              <div className="bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
                <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                  Total interest
                </p>
                <p className="font-h2 text-h2 text-primary mt-1">
                  {formatEUR(totalInterest)}
                </p>
              </div>

              <div className="md:col-span-2 bg-white rounded-xl p-lg shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-surface-container">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-lg">
                  <div>
                    <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                      Purpose
                    </p>
                    <p className="font-financial-data text-financial-data text-primary mt-1 capitalize">
                      {purpose.replace('-', ' ')}
                    </p>
                  </div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                      Employment
                    </p>
                    <p className="font-financial-data text-financial-data text-primary mt-1 capitalize">
                      {employment.replace('-', ' ')}
                    </p>
                  </div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface-variant uppercase">
                      Total repayment
                    </p>
                    <p className="font-financial-data text-financial-data text-primary mt-1">
                      {formatEUR(totalRepayment)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-md">
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full bg-primary-container text-white py-4 rounded-xl font-h3 text-h3 shadow-[0_12px_24px_rgba(10,37,64,0.15)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                Submit Application
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full bg-transparent text-primary py-4 rounded-xl font-h3 text-h3 border-[1.5px] border-outline-variant hover:bg-surface-container-low transition-colors"
              >
                Edit Details
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
