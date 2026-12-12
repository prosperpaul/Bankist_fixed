'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Loader2, Share2, XCircle } from 'lucide-react';

import type { Contact } from '@/lib/types';
import { banks, initialAccounts } from '@/lib/data';
import { formatNairaWhole } from '@/lib/format';
import { STROKE } from './shared';

/** Bottom sheet frame: scrim, rounded top, handle, Esc to close. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" aria-label="Close" onClick={onClose} className="tw-scrim absolute inset-0 bg-ink/40" />
      <div className="tw-sheet relative max-h-[92vh] w-full max-w-[28rem] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h2 className="mb-4 font-heading text-headline-sm text-ink">{label}</h2>
        {children}
      </div>
    </div>
  );
}

const inputClass =
  'min-h-[52px] w-full rounded-lg border border-line bg-card px-4 text-body-lg text-ink outline-none transition placeholder:text-ink-muted focus:border-teal focus:ring-2 focus:ring-teal/20';

// Demo account-name lookup: the same account number always gives the same name.
const sampleNames = ['Adaeze Nwosu', 'Emeka Obi', 'Funke Adeyemi', 'Ibrahim Musa', 'Ngozi Eze', 'Segun Alabi', 'Zainab Bello'];
function nameForAccount(num: string) {
  const sum = num.split('').reduce((s, d) => s + Number(d), 0);
  return sampleNames[sum % sampleNames.length];
}

/** Add someone new: a Bankist @tag, or a bank + 10-digit account number. */
export function NewRecipientSheet({
  initialTab,
  selfUsername,
  onClose,
  onPick,
}: {
  initialTab: 'bankist' | 'bank';
  selfUsername: string;
  onClose: () => void;
  onPick: (c: Contact) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [tag, setTag] = useState('');
  const [bank, setBank] = useState(banks[0]);
  const [number, setNumber] = useState('');
  const [looking, setLooking] = useState(false);
  const [resolved, setResolved] = useState<string | null>(null);

  // Bankist @tag lookup (instant, from the demo users).
  const cleanTag = tag.trim().toLowerCase().replace(/^@/, '');
  const tagUser = initialAccounts.find(a => a.username === cleanTag);
  const tagIsSelf = cleanTag === selfUsername;

  // Bank account lookup: pretend to ask the other bank for the name.
  useEffect(() => {
    if (tab !== 'bank' || number.length !== 10) return;
    const start = setTimeout(() => setLooking(true), 0);
    const done = setTimeout(() => {
      setResolved(nameForAccount(number));
      setLooking(false);
    }, 700);
    return () => {
      clearTimeout(start);
      clearTimeout(done);
    };
  }, [tab, number, bank]);

  const bankReady = tab === 'bank' && number.length === 10 && !!resolved && !looking;
  const tagReady = tab === 'bankist' && !!tagUser && !tagIsSelf;

  return (
    <Sheet label="New recipient" onClose={onClose}>
      <div role="tablist" className="mb-4 grid grid-cols-2 rounded-full bg-surface-container p-1">
        {(
          [
            ['bankist', 'Bankist @tag'],
            ['bank', 'Bank account'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[40px] rounded-full text-label-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
              tab === id ? 'bg-petrol text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'bankist' ? (
        <>
          <label className="block">
            <span className="mb-1.5 block text-label-md text-ink-muted">Their @tag</span>
            <input autoFocus value={tag} onChange={e => setTag(e.target.value)} placeholder="@username" autoCapitalize="none" spellCheck={false} className={inputClass} />
          </label>
          {cleanTag.length >= 3 && (
            <p className={`tw-enter mt-3 flex items-center gap-2 text-body-md ${tagReady ? 'text-money-in' : 'text-danger'}`}>
              {tagReady ? <CheckCircle2 size={18} strokeWidth={STROKE} /> : <XCircle size={18} strokeWidth={STROKE} />}
              {tagIsSelf ? "That's you. Pick someone else." : tagUser ? tagUser.owner : 'No Bankist user with that @tag'}
            </p>
          )}
          <p className="mt-2 text-body-sm text-ink-muted">Demo tags: davis10, thomas10, sarah10, jerry10</p>
        </>
      ) : (
        <>
          <label className="block">
            <span className="mb-1.5 block text-label-md text-ink-muted">Bank</span>
            <select
              value={bank}
              onChange={e => {
                setBank(e.target.value);
                setResolved(null);
              }}
              className={inputClass}
            >
              {banks.map(b => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-label-md text-ink-muted">Account number</span>
            <input
              autoFocus
              inputMode="numeric"
              value={number}
              onChange={e => {
                setNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                setResolved(null);
              }}
              placeholder="10 digits"
              className={`${inputClass} tabular-nums tracking-wider`}
            />
          </label>
          <p className="mt-3 flex min-h-6 items-center gap-2 text-body-md">
            {number.length > 0 && number.length < 10 && <span className="text-ink-muted">{10 - number.length} more digits</span>}
            {looking && (
              <span className="flex items-center gap-2 text-ink-muted">
                <Loader2 size={16} strokeWidth={STROKE} className="animate-spin" /> Checking account…
              </span>
            )}
            {bankReady && (
              <span className="tw-enter flex items-center gap-2 text-money-in">
                <CheckCircle2 size={18} strokeWidth={STROKE} /> {resolved}
              </span>
            )}
          </p>
        </>
      )}

      <button
        type="button"
        disabled={!(tagReady || bankReady)}
        onClick={() =>
          tab === 'bankist' && tagUser
            ? onPick({ name: tagUser.owner, username: tagUser.username })
            : resolved && onPick({ name: resolved, bank, accountNumber: number })
        }
        className="mt-5 min-h-[52px] w-full rounded-full bg-petrol text-label-lg text-white outline-none transition active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:bg-surface-container-high disabled:text-ink-muted"
      >
        Continue
      </button>
    </Sheet>
  );
}

/** Make a payment link to send to someone. */
export function RequestSheet({
  username,
  onClose,
  onToast,
}: {
  username: string;
  onClose: () => void;
  onToast: (m: string) => void;
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const value = Number(amount || 0);
  const link = `https://bankist.app/pay/${username}${value ? `?amount=${value}` : ''}${note ? `${value ? '&' : '?'}note=${encodeURIComponent(note)}` : ''}`;
  const message = `Pay me${value ? ` ${formatNairaWhole(value)}` : ''} on Bankist${note ? ` for ${note}` : ''}: ${link}`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bankist payment request', text: message });
      } catch {
        /* closed */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      onToast('Payment link copied');
    } catch {
      onToast("Couldn't copy the link");
    }
  };

  return (
    <Sheet label="Request money" onClose={onClose}>
      <label className="block">
        <span className="mb-1.5 block text-label-md text-ink-muted">Amount (optional)</span>
        <input
          autoFocus
          inputMode="numeric"
          value={amount}
          onChange={e => setAmount(e.target.value.replace(/\D/g, '').slice(0, 9))}
          placeholder="₦0"
          className={`${inputClass} tabular-nums`}
        />
      </label>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-label-md text-ink-muted">What it’s for (optional)</span>
        <input value={note} onChange={e => setNote(e.target.value.slice(0, 40))} placeholder="Dinner split" className={inputClass} />
      </label>
      <div className="mt-4 rounded-lg border border-line bg-canvas p-3">
        <p className="text-label-md text-ink-muted">Your link</p>
        <p className="mt-1 break-all text-body-md text-teal">{link}</p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              onToast('Link copied');
            } catch {
              onToast("Couldn't copy the link");
            }
          }}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-teal text-label-lg text-teal outline-none hover:bg-secondary-container/30 focus-visible:ring-2 focus-visible:ring-teal"
        >
          <Copy size={18} strokeWidth={STROKE} /> Copy link
        </button>
        <button
          type="button"
          onClick={share}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-petrol text-label-lg text-white outline-none hover:bg-primary focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          <Share2 size={18} strokeWidth={STROKE} /> Share
        </button>
      </div>
      <p className="mt-3 text-center text-body-sm text-ink-muted">Demo app: the link doesn’t take real payments.</p>
    </Sheet>
  );
}
