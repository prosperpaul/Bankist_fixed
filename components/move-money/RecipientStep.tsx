'use client';

import { useMemo, useState } from 'react';
import { ChevronRight, Plus, Search, SearchX } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { Avatar, STROKE, StepHeader, contactLine, firstName, isBankist } from './shared';

type Tab = 'bankist' | 'bank';

/** "Send money": choose who to pay. */
export default function RecipientStep({
  contacts,
  onBack,
  onPick,
  onNewRecipient,
}: {
  contacts: Contact[];
  onBack: () => void;
  onPick: (c: Contact) => void;
  onNewRecipient: (tab: Tab) => void;
}) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('bankist');

  const q = query.trim().toLowerCase().replace(/^@/, '');
  const matches = useMemo(
    () =>
      contacts.filter(c => {
        if (q) {
          const hay = `${c.name} ${c.username ?? ''} ${c.accountNumber ?? ''} ${c.bank ?? ''}`.toLowerCase();
          return hay.includes(q);
        }
        return tab === 'bankist' ? isBankist(c) : !isBankist(c);
      }),
    [contacts, q, tab],
  );

  return (
    <div className="tw-slide-in mx-auto min-h-screen max-w-[28rem] px-4 pb-10 lg:max-w-[36rem]">
      <StepHeader title="Send money" onBack={onBack} />

      <label className="relative mt-2 block">
        <span className="sr-only">Search name, @tag or account number</span>
        <Search size={20} strokeWidth={STROKE} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search name, @tag, or account number"
          className="min-h-[52px] w-full rounded-lg border border-line bg-card pl-12 pr-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:ring-2 focus:ring-teal/20"
        />
      </label>

      {!q && (
        <>
          {/* Bankist / Bank transfer switch */}
          <div role="tablist" aria-label="Send to" className="relative mt-4 grid grid-cols-2 rounded-full bg-surface-container p-1">
            <span
              aria-hidden="true"
              className={`absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full bg-petrol transition-transform duration-300 ${
                tab === 'bank' ? 'translate-x-full' : ''
              }`}
            />
            {(
              [
                ['bankist', 'Bankist'],
                ['bank', 'Bank transfer'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`relative min-h-[44px] rounded-full text-label-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
                  tab === id ? 'text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNewRecipient(tab)}
            className="mt-4 flex w-full items-center gap-4 rounded-2xl border border-line bg-card p-4 text-left outline-none transition hover:border-teal/40 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-teal"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-saffron text-ink">
              <Plus size={24} strokeWidth={STROKE} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-label-lg text-ink">New recipient</span>
              <span className="block text-body-md text-ink-muted">
                {tab === 'bankist' ? 'Send to a new @tag' : 'Send to a new bank account'}
              </span>
            </span>
            <ChevronRight size={20} strokeWidth={STROKE} className="text-ink-muted" />
          </button>

          <p className="mt-6 text-label-md text-ink-muted">Frequent</p>
          <div className="hide-scrollbar -mx-4 mt-2 flex gap-4 overflow-x-auto px-4 pb-1">
            {contacts.slice(0, 6).map(c => (
              <button
                key={c.name}
                type="button"
                onClick={() => onPick(c)}
                className="group flex w-16 shrink-0 flex-col items-center gap-1.5 outline-none"
              >
                <span className="rounded-full transition group-hover:-translate-y-0.5 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-teal group-focus-visible:ring-offset-2">
                  <Avatar name={c.name} />
                </span>
                <span className="w-full truncate text-center text-body-md text-ink">{firstName(c.name)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <p className="mt-6 text-label-md text-ink-muted">{q ? 'Results' : 'All contacts'}</p>
      {matches.length === 0 ? (
        <div className="mt-2 rounded-2xl border border-line bg-card p-6 text-center">
          <SearchX size={26} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
          <p className="text-label-lg text-ink">No one found</p>
          <p className="text-body-sm text-ink-muted">Try a different name, or add them as a new recipient.</p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {matches.map((c, i) => (
            <li key={c.name} className="tw-enter" style={{ animationDelay: `${i * 40}ms` }}>
              <button
                type="button"
                onClick={() => onPick(c)}
                className="flex w-full items-center gap-3 p-4 text-left outline-none transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low"
              >
                <Avatar name={c.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-label-lg text-ink">{c.name}</span>
                  <span className="block truncate text-body-md tabular-nums text-ink-muted">{contactLine(c)}</span>
                </span>
                <ChevronRight size={20} strokeWidth={STROKE} className="text-ink-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
