'use client';

import { Fragment, useState } from 'react';
import type { Account, SubAccount } from '@/lib/types';
import { formatEUR } from '@/lib/format';

type RecipientTab = 'recent' | 'my' | 'external';

interface Step1Props {
  subAccounts: SubAccount[];
  recipients: Account[];
  selectedFrom: string | null;
  selectedTo: string | null;
  onSelectFrom: (iban: string) => void;
  onSelectTo: (username: string) => void;
  onContinue: () => void;
}

const steps = [
  { n: 1, label: 'Accounts' },
  { n: 2, label: 'Details' },
  { n: 3, label: 'Confirm' },
] as const;

function Stepper({ current }: { current: number }) {
  return (
    <div className="mb-xl flex items-center justify-center">
      <div className="flex items-center w-full max-w-lg">
        {steps.map((s, i) => {
          const done = s.n < current;
          const active = s.n === current;
          return (
            <Fragment key={s.n}>
              <div className="flex flex-col items-center flex-1">
                <div
                  className={
                    active
                      ? 'w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white text-h3 font-h3 mb-2 ring-4 ring-secondary-container/30'
                      : done
                        ? 'w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white mb-2'
                        : 'w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant text-h3 font-h3 mb-2'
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
                    active
                      ? 'text-label-md font-label-md uppercase tracking-wider text-primary'
                      : 'text-label-md font-label-md uppercase tracking-wider text-on-surface-variant'
                  }
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={
                    done
                      ? 'h-[2px] flex-1 bg-secondary mb-6 mx-2'
                      : 'h-[2px] flex-1 bg-outline-variant mb-6 mx-2'
                  }
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default function Step1SelectAccounts(props: Step1Props) {
  const [tab, setTab] = useState<RecipientTab>('recent');
  const canContinue = Boolean(props.selectedFrom && props.selectedTo);

  return (
    <>
      <Stepper current={1} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        {/* From Account */}
        <div className="lg:col-span-5 space-y-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-h2 text-h2 text-primary">From Account</h2>
            <span className="text-body-sm text-on-surface-variant">Step 1 of 3</span>
          </div>
          <div className="space-y-md">
            {props.subAccounts.map(acc => {
              const isSelected = props.selectedFrom === acc.iban;
              return (
                <button
                  key={acc.iban}
                  type="button"
                  onClick={() => props.onSelectFrom(acc.iban)}
                  className={
                    'w-full text-left p-lg bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] transition-all active:scale-[0.98] relative overflow-hidden border-2 ' +
                    (isSelected ? 'border-secondary' : 'border-transparent')
                  }
                >
                  {isSelected && (
                    <div className="absolute top-0 right-0 p-4">
                      <span
                        className="material-symbols-outlined text-secondary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        check_circle
                      </span>
                    </div>
                  )}
                  <div className="flex items-start gap-md">
                    <div
                      className={
                        'w-12 h-12 rounded-full flex items-center justify-center shrink-0 ' +
                        (acc.type === 'checking'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container-highest text-primary-container')
                      }
                    >
                      <span className="material-symbols-outlined">{acc.icon}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-h3 text-h3 text-primary-container">{acc.name}</h3>
                      <p className="text-body-sm text-on-surface-variant mt-1">{acc.iban}</p>
                      <div className="mt-4">
                        <p className="text-label-md font-label-md text-on-surface-variant uppercase">
                          Available Balance
                        </p>
                        <p className="text-h1 font-h1 font-financial-data text-primary mt-1">
                          {formatEUR(acc.balance)}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* To Recipient */}
        <div className="lg:col-span-7 space-y-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-h2 text-h2 text-primary">To Recipient</h2>
          </div>

          <div className="flex p-1 bg-surface-container rounded-lg w-fit">
            {(['recent', 'my', 'external'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={
                  tab === t
                    ? 'px-6 py-2 bg-white shadow-sm rounded-md text-body-sm font-semibold text-primary'
                    : 'px-6 py-2 text-body-sm font-medium text-on-surface-variant hover:text-primary transition-colors'
                }
              >
                {t === 'recent' ? 'Recent' : t === 'my' ? 'My Accounts' : 'External'}
              </button>
            ))}
          </div>

          {tab === 'recent' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-md">
              <button
                type="button"
                className="group flex flex-col items-center justify-center p-lg border-2 border-dashed border-outline-variant rounded-xl hover:border-secondary hover:bg-secondary-container/10 transition-all aspect-square"
              >
                <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center group-hover:bg-secondary-container transition-colors mb-4">
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-on-secondary-container">
                    add
                  </span>
                </div>
                <span className="font-body-md font-semibold text-primary">New Recipient</span>
              </button>

              {props.recipients.map(r => {
                const isSelected = props.selectedTo === r.username;
                const initials = r.owner
                  .split(' ')
                  .map(n => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();
                const displayName = r.owner.split(' ').slice(0, 2).join(' ');
                return (
                  <button
                    key={r.username}
                    type="button"
                    onClick={() => props.onSelectTo(r.username)}
                    className={
                      'flex flex-col items-center p-lg bg-white rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] transition-all aspect-square relative border-2 ' +
                      (isSelected ? 'border-secondary' : 'border-transparent')
                    }
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <span
                          className="material-symbols-outlined text-secondary"
                          style={{ fontVariationSettings: "'FILL' 1", fontSize: 20 }}
                        >
                          check_circle
                        </span>
                      </div>
                    )}
                    <div
                      className={
                        'w-16 h-16 rounded-full mb-4 flex items-center justify-center bg-primary-container text-white font-semibold ring-2 ' +
                        (isSelected ? 'ring-secondary' : 'ring-transparent')
                      }
                    >
                      {initials}
                    </div>
                    <span className="font-body-md font-semibold text-primary text-center">
                      {displayName}
                    </span>
                    <span className="text-label-md text-on-surface-variant mt-1">
                      @{r.username}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'my' && (
            <div className="p-lg text-center text-outline border border-dashed border-outline-variant rounded-xl">
              Transfers between your own accounts will be available soon.
            </div>
          )}

          {tab === 'external' && (
            <div className="p-lg text-center text-outline border border-dashed border-outline-variant rounded-xl">
              External bank transfers will be available soon.
            </div>
          )}

          <div className="pt-xl flex justify-end">
            <button
              disabled={!canContinue}
              onClick={props.onContinue}
              className={
                canContinue
                  ? 'bg-primary text-on-primary px-12 py-4 rounded-xl font-h3 text-h3 active:scale-[0.97] transition-transform shadow-lg shadow-primary-container/20 flex items-center gap-2'
                  : 'bg-surface-container-highest text-outline px-12 py-4 rounded-xl font-h3 text-h3 cursor-not-allowed flex items-center gap-2'
              }
            >
              <span>Continue</span>
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
