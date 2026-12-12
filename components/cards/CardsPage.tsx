'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, CreditCard, Landmark, PiggyBank, Plus, TrendingUp, type LucideIcon } from 'lucide-react';

import type { Account, Card } from '@/lib/types';
import { deriveSubAccounts } from '@/lib/data';
import { formatNaira } from '@/lib/format';
import AppHeader from '@/components/layout/AppHeader';
import AppNav, { type NavTarget } from '@/components/layout/AppNav';
import { useIsDesktop } from '@/lib/useIsDesktop';
import CardsDesktop from './CardsDesktop';
import CardDetailView, { type Toast } from './CardDetailView';
import VerifyCodeScreen from './VerifyCodeScreen';
import { cardBadge, cardKindLabel, cardSubtitle, last4, skinOf } from './skins';

const STROKE = 1.75;
const REVEAL_MS = 30_000;

interface CardsPageProps {
  currentAccount: Account;
  cards: Card[];
  onUpdateCards: (updater: (cards: Card[]) => Card[]) => void;
  onBack: () => void;
  onNotification: (msg: string) => void;
  onTrackDelivery: (cardId: string) => void;
  onActivateCard: (cardId: string) => void;
  onReplaceCard: (cardId: string) => void;
  /** Bottom bar navigation. Without it, only Home (onBack) works. */
  onNavigate?: (target: NavTarget) => void;
  timer?: number;
  /** Open straight on a card (used by the preview page). */
  initialCardId?: string;
}

type Screen = { kind: 'list' } | { kind: 'detail'; cardId: string } | { kind: 'verify'; cardId: string };

export default function CardsPage({
  currentAccount,
  cards,
  onUpdateCards,
  onBack,
  onTrackDelivery,
  onActivateCard,
  onReplaceCard,
  onNavigate,
  timer = 300,
  initialCardId,
}: CardsPageProps) {
  const [screen, setScreen] = useState<Screen>(
    initialCardId ? { kind: 'detail', cardId: initialCardId } : { kind: 'list' },
  );
  const [tab, setTab] = useState<'cards' | 'accounts'>('cards');
  const [addOpen, setAddOpen] = useState(false);
  const [revealed, setRevealed] = useState<{ cardId: string; until: number } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [now] = useState(() => Date.now());
  const desktop = useIsDesktop();

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.action ? 5000 : 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const navigate = (target: NavTarget) => {
    if (target === 'cards') return setScreen({ kind: 'list' });
    if (target === 'home') return onBack();
    onNavigate?.(target);
  };

  const updateCard = useCallback(
    (cardId: string, patch: (c: Card) => Partial<Card>) =>
      onUpdateCards(prev => prev.map(c => (c.id === cardId ? { ...c, ...patch(c) } : c))),
    [onUpdateCards],
  );

  const hide = useCallback(() => setRevealed(null), []);

  const addCard = (disposable: boolean) => {
    const digits = () => String(Math.floor(1000 + Math.random() * 9000));
    const four = digits();
    const exp = new Date();
    exp.setFullYear(exp.getFullYear() + 3);
    const card: Card = {
      id: `${currentAccount.username}-card-${Date.now()}`,
      brandName: disposable ? 'Bankist Disposable' : 'Bankist Virtual',
      type: 'virtual',
      theme: 'mint',
      skin: disposable ? 'lilac' : 'saffron',
      maskedPan: `•••• •••• •••• ${four}`,
      fullPan: `4242 ${digits()} ${digits()} ${four}`,
      cvv: String(Math.floor(100 + Math.random() * 900)),
      holder: currentAccount.owner.toUpperCase(),
      expiry: `${String(exp.getMonth() + 1).padStart(2, '0')}/${String(exp.getFullYear()).slice(-2)}`,
      frozen: false,
      spendingLimit: disposable ? 100_000 : 200_000,
      spendingUsed: 0,
      settings: { onlinePayments: true, contactless: false, atmWithdrawals: false, international: false },
      status: 'active',
      ...(disposable
        ? { disposable: true, expiresAt: new Date(Date.now() + 24 * 3_600_000).toISOString() }
        : {}),
    };
    onUpdateCards(prev => [...prev, card]);
    setAddOpen(false);
    setToast({ message: disposable ? 'Disposable card ready. It works for 24 hours.' : 'Virtual card ready to use' });
  };

  // ---- Verify step ----
  if (screen.kind === 'verify') {
    return (
      <VerifyCodeScreen
        sentTo="4821"
        onBack={() => setScreen({ kind: 'detail', cardId: screen.cardId })}
        onVerified={() => {
          setRevealed({ cardId: screen.cardId, until: Date.now() + REVEAL_MS });
          setScreen({ kind: 'detail', cardId: screen.cardId });
        }}
      />
    );
  }

  const detailIndex = screen.kind === 'detail' ? cards.findIndex(c => c.id === screen.cardId) : -1;
  const detailCard = detailIndex >= 0 ? cards[detailIndex] : null;

  return (
    <div className={`min-h-screen bg-canvas pb-32 font-sans text-ink ${onNavigate ? 'lg:pb-12 lg:pl-64' : ''}`}>
      <AppHeader
        ownerName={currentAccount.owner}
        onBell={() => setToast({ message: 'You have no new notifications' })}
        onNavigate={onNavigate ? navigate : undefined}
        searchPlaceholder="Search cards and transactions…"
      />

      {desktop && onNavigate ? (
        <CardsDesktop
          account={currentAccount}
          cards={cards}
          selectedId={detailCard?.id ?? cards[0]?.id ?? null}
          revealedUntil={revealed && revealed.cardId === (detailCard?.id ?? cards[0]?.id) ? revealed.until : 0}
          onSelect={id => {
            hide();
            setScreen({ kind: 'detail', cardId: id });
          }}
          onAdd={() => setAddOpen(true)}
          onRequestReveal={id => setScreen({ kind: 'verify', cardId: id })}
          onHide={hide}
          onUpdate={updateCard}
          onToast={setToast}
          onReplace={onReplaceCard}
          onTrackDelivery={onTrackDelivery}
          onActivate={onActivateCard}
          onSeeAll={() => navigate('transactions')}
        />
      ) : detailCard ? (
        <CardDetailView
          key={detailCard.id}
          card={detailCard}
          index={detailIndex}
          account={currentAccount}
          revealedUntil={revealed?.cardId === detailCard.id ? revealed.until : 0}
          onBack={() => {
            hide();
            setScreen({ kind: 'list' });
          }}
          onRequestReveal={() => setScreen({ kind: 'verify', cardId: detailCard.id })}
          onHide={hide}
          onUpdate={patch => updateCard(detailCard.id, patch)}
          onToast={setToast}
          onReplace={() => onReplaceCard(detailCard.id)}
          onTrackDelivery={() => onTrackDelivery(detailCard.id)}
          onActivate={() => onActivateCard(detailCard.id)}
        />
      ) : (
        <main className="tw-enter mx-auto max-w-[28rem] px-4 pt-6 lg:max-w-[40rem]">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-heading text-headline-lg text-ink">{tab === 'cards' ? 'Cards' : 'Accounts'}</h1>
            <Segmented value={tab} onChange={setTab} />
          </div>

          {tab === 'cards' ? (
            <>
              {/* Wallet stack: each card overlaps the one above */}
              <ul className="mt-6">
                {cards.map((card, i) => {
                  const skin = skinOf(card, i);
                  const badge = cardBadge(card, now);
                  const dim = card.frozen || badge === 'Expired';
                  return (
                    <li
                      key={card.id}
                      className={`tw-enter relative ${i > 0 ? '-mt-6' : ''}`}
                      style={{ zIndex: i + 1, animationDelay: `${i * 70}ms` }}
                    >
                      <button
                        type="button"
                        onClick={() => setScreen({ kind: 'detail', cardId: card.id })}
                        aria-label={`${skin.name}, ${cardSubtitle(card)}, ending ${last4(card)}, ${badge}`}
                        className={`relative flex h-[200px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-black/5 p-6 text-left shadow-[0_-4px_16px_rgba(11,58,69,0.12)] outline-none transition duration-200 hover:-translate-y-2 focus-visible:-translate-y-2 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${skin.bg} ${skin.text} ${
                          dim ? 'grayscale-[0.7]' : ''
                        }`}
                      >
                        <span className="card-grain pointer-events-none absolute inset-0" />
                        <span className="relative flex items-start justify-between gap-3">
                          <span>
                            <span className="block font-heading text-headline-md">{skin.name}</span>
                            <span className={`block text-body-lg ${skin.sub}`}>{cardSubtitle(card)}</span>
                          </span>
                          <span className={`shrink-0 rounded-full border px-3 py-1 text-label-md ${skin.badge}`}>{badge}</span>
                        </span>
                        <span className="relative flex items-end justify-between">
                          <span className="font-heading text-headline-md tabular-nums tracking-wider">•••• {last4(card)}</span>
                          <span className="text-body-lg">{cardKindLabel(card)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {cards.length === 0 && (
                <div className="mt-6 rounded-2xl border border-line bg-card p-8 text-center">
                  <CreditCard size={28} strokeWidth={STROKE} className="mx-auto mb-2 text-ink-muted" />
                  <p className="text-label-lg text-ink">No cards yet</p>
                  <p className="text-body-sm text-ink-muted">Add a virtual card to start paying online.</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="mt-8 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-teal bg-card text-label-lg text-teal outline-none transition hover:bg-secondary-container/30 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
              >
                <Plus size={20} strokeWidth={STROKE} />
                Add card
              </button>
            </>
          ) : (
            <AccountsList account={currentAccount} />
          )}
        </main>
      )}

      <AppNav active="cards" ownerName={onNavigate ? currentAccount.owner : undefined} timer={timer} onNavigate={navigate} />

      {addOpen && <AddCardSheet onClose={() => setAddOpen(false)} onPick={addCard} />}

      {toast && (
        <div
          role="status"
          className="tw-toast fixed bottom-28 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[26rem] items-center justify-between gap-4 rounded-2xl bg-petrol px-5 py-4 text-white shadow-lg"
        >
          <span className="text-body-lg">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.run();
                setToast(null);
              }}
              className="min-h-[44px] rounded-full px-2 text-label-lg text-saffron outline-none hover:underline focus-visible:ring-2 focus-visible:ring-saffron"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Segmented({
  value,
  onChange,
}: {
  value: 'cards' | 'accounts';
  onChange: (v: 'cards' | 'accounts') => void;
}) {
  return (
    <div role="tablist" aria-label="Show" className="relative flex rounded-full border border-line bg-surface-container p-1">
      {/* Sliding white pill behind the active option */}
      <span
        aria-hidden="true"
        className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-full border border-line bg-card shadow-sm transition-transform duration-300 ${
          value === 'accounts' ? 'translate-x-full' : ''
        }`}
      />
      {(['cards', 'accounts'] as const).map(v => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={`relative min-h-[40px] min-w-[96px] rounded-full px-4 text-body-lg capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal ${
            value === v ? 'text-teal' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

const accountIcons: Record<string, LucideIcon> = {
  checking: Landmark,
  savings: PiggyBank,
  investment: TrendingUp,
  credit: CreditCard,
};

function AccountsList({ account }: { account: Account }) {
  const accounts = useMemo(() => deriveSubAccounts(account), [account]);
  return (
    <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
      {accounts.map((a, i) => {
        const Icon = accountIcons[a.type] ?? Landmark;
        return (
          <li key={a.name} className="tw-enter flex items-center gap-3 p-4" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
              <Icon size={20} strokeWidth={STROKE} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-lg text-ink">{a.name}</p>
              <p className="text-body-sm tabular-nums text-ink-muted">{a.iban}</p>
            </div>
            <span className="font-heading text-label-lg tabular-nums text-ink">{formatNaira(a.balance)}</span>
          </li>
        );
      })}
    </ul>
  );
}

function AddCardSheet({ onClose, onPick }: { onClose: () => void; onPick: (disposable: boolean) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const options = [
    {
      disposable: false,
      icon: CreditCard,
      title: 'Virtual card',
      text: 'Ready instantly. Use it for online shopping and subscriptions.',
    },
    {
      disposable: true,
      icon: Clock,
      title: 'Disposable card',
      text: 'Works for 24 hours, then stops. Good for sites you don’t trust yet.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Add a card">
      <button type="button" aria-label="Close" onClick={onClose} className="tw-scrim absolute inset-0 bg-primary/30" />
      <div className="tw-sheet relative w-full max-w-[28rem] rounded-t-[28px] border border-line bg-card px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h2 className="mb-3 px-1 font-heading text-headline-sm text-ink">Add a card</h2>
        <div className="space-y-2">
          {options.map((o, i) => {
            const Icon = o.icon;
            return (
              <button
                key={o.title}
                type="button"
                autoFocus={i === 0}
                onClick={() => onPick(o.disposable)}
                className="flex w-full items-center gap-4 rounded-2xl border border-line p-4 text-left outline-none transition hover:border-teal/40 hover:bg-secondary-container/20 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-teal"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
                  <Icon size={22} strokeWidth={STROKE} />
                </span>
                <span>
                  <span className="block text-label-lg text-ink">{o.title}</span>
                  <span className="block text-body-md text-ink-muted">{o.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
