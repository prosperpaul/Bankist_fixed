'use client';

import { useMemo } from 'react';
import { formatEUR } from '@/lib/format';
import { calculateAmortization, generateSchedule } from '@/lib/loan';

interface Step1Props {
  amount: number;
  termMonths: number;
  rate: number;
  onAmountChange: (value: number) => void;
  onTermChange: (value: number) => void;
  onContinue: () => void;
  onSaveDraft: () => void;
}

export default function Step1Configure({
  amount,
  termMonths,
  rate,
  onAmountChange,
  onTermChange,
  onContinue,
  onSaveDraft,
}: Step1Props) {
  const { monthlyPayment, totalInterest, totalRepayment } = useMemo(
    () => calculateAmortization(amount, rate, termMonths),
    [amount, rate, termMonths]
  );

  const schedule = useMemo(
    () => generateSchedule(amount, rate, termMonths).slice(0, 4),
    [amount, rate, termMonths]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
      {/* Configuration Form */}
      <div className="lg:col-span-7 space-y-gutter">
        <div className="bg-surface-container-lowest p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-slate-50">
          <h2 className="font-h2 text-h2 text-primary mb-2">Loan Configuration</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-8">
            Adjust the amount and term to see your estimated monthly commitments.
          </p>

          <div className="space-y-12">
            {/* Amount */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <label
                  htmlFor="loan-amount"
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant"
                >
                  Loan amount
                </label>
                <div className="font-h1 text-h1 text-primary">{formatEUR(amount)}</div>
              </div>
              <input
                id="loan-amount"
                type="range"
                min={1000}
                max={100000}
                step={500}
                value={amount}
                onChange={e => onAmountChange(Number(e.target.value))}
                className="w-full h-1.5 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary-container"
              />
              <div className="flex justify-between text-body-sm text-on-surface-variant font-body-sm">
                <span>{formatEUR(1000)}</span>
                <span>{formatEUR(100000)}</span>
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <label
                  htmlFor="loan-term"
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant"
                >
                  Duration
                </label>
                <div className="font-h1 text-h1 text-primary">
                  {termMonths}{' '}
                  <span className="text-h3 font-h3 text-on-surface-variant">Months</span>
                </div>
              </div>
              <input
                id="loan-term"
                type="range"
                min={6}
                max={72}
                step={6}
                value={termMonths}
                onChange={e => onTermChange(Number(e.target.value))}
                className="w-full h-1.5 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary-container"
              />
              <div className="flex justify-between text-body-sm text-on-surface-variant font-body-sm">
                <span>6 Months</span>
                <span>72 Months</span>
              </div>
            </div>
          </div>

          {/* Current rate */}
          <div className="mt-12 p-md bg-surface-container-low rounded-xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center">
              <span
                className="material-symbols-outlined text-on-secondary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                percent
              </span>
            </div>
            <div>
              <div className="font-label-md text-label-md text-on-surface-variant">
                Current interest rate
              </div>
              <div className="font-h3 text-h3 text-primary">
                {rate.toFixed(2)}%{' '}
                <span className="text-body-sm font-body-sm text-secondary font-medium">
                  Fixed APR
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-stretch">
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 bg-primary text-white py-4 px-8 rounded-xl font-h3 text-h3 hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Continue Application
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            className="px-8 py-4 rounded-xl border-[1.5px] border-slate-200 text-primary font-h3 text-h3 hover:bg-slate-50 transition-all"
          >
            Save Draft
          </button>
        </div>
      </div>

      {/* Amortization Summary */}
      <aside className="lg:col-span-5 space-y-gutter">
        <div className="bg-primary-container text-white p-xl rounded-xl shadow-[0_20px_48px_rgba(10,37,64,0.12)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary-container opacity-10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <h3 className="font-h3 text-h3 mb-6 flex items-center gap-2 relative z-10">
            <span className="material-symbols-outlined">analytics</span>
            Summary
          </h3>
          <div className="space-y-6 relative z-10">
            <div className="pb-6 border-b border-white/10">
              <div className="font-label-md text-label-md text-on-primary-container uppercase tracking-widest mb-1">
                Estimated monthly payment
              </div>
              <div className="text-[40px] font-bold leading-none tracking-tight">
                {formatEUR(monthlyPayment)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-label-md text-label-md text-on-primary-container uppercase mb-1">
                  Total interest
                </div>
                <div className="font-h3 text-h3">{formatEUR(totalInterest)}</div>
              </div>
              <div>
                <div className="font-label-md text-label-md text-on-primary-container uppercase mb-1">
                  Total repayment
                </div>
                <div className="font-h3 text-h3">{formatEUR(totalRepayment)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Amortization mini list */}
        <div className="bg-surface-container-lowest p-xl rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-h3 text-h3 text-primary">Payment Schedule</h4>
            <button
              type="button"
              className="text-on-secondary-container font-label-md text-label-md hover:underline"
            >
              View Full Table
            </button>
          </div>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
            {schedule.map((row, i) => (
              <div
                key={row.month}
                className={
                  'flex justify-between items-center p-3 rounded-lg hover:bg-surface-container-low transition-colors border-l-4 ' +
                  (i === 0 ? 'border-secondary-container' : 'border-slate-100')
                }
              >
                <div>
                  <div className="font-financial-data text-financial-data text-primary">
                    Month {row.month}
                  </div>
                  <div className="text-[10px] font-label-md text-on-surface-variant uppercase">
                    {row.date.toLocaleDateString('en-GB', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-financial-data text-financial-data text-primary">
                    {formatEUR(row.payment)}
                  </div>
                  <div
                    className={
                      'text-[10px] font-label-md ' +
                      (i === 0
                        ? 'text-secondary font-bold'
                        : 'text-on-surface-variant')
                    }
                  >
                    PRINCIPAL: {formatEUR(row.principal)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
