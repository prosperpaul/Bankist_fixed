import type { Card, CardSkin } from '@/lib/types';

// The three Tidewater card colours.
export const skins: Record<
  CardSkin,
  { name: string; bg: string; text: string; sub: string; badge: string }
> = {
  petrol: {
    name: 'Petrol Tide',
    bg: 'bg-gradient-to-br from-petrol to-teal',
    text: 'text-white',
    sub: 'text-primary-fixed',
    badge: 'border-white/25 bg-white/15 text-white',
  },
  saffron: {
    name: 'Saffron Dune',
    bg: 'bg-gradient-to-br from-saffron to-saffron-deep',
    text: 'text-ink',
    sub: 'text-on-tertiary-fixed-variant',
    badge: 'border-ink/15 bg-ink/10 text-ink',
  },
  lilac: {
    name: 'Lilac Dusk',
    bg: 'bg-gradient-to-br from-lilac-deep to-lilac-night',
    text: 'text-white',
    sub: 'text-lilac',
    badge: 'border-white/25 bg-white/15 text-white',
  },
};

const order: CardSkin[] = ['petrol', 'saffron', 'lilac'];

export function skinOf(card: Card, index: number) {
  return skins[card.skin ?? order[index % order.length]];
}

/** Short line under the card name, e.g. "Physical debit". */
export function cardSubtitle(card: Card) {
  if (card.disposable) return 'Disposable card';
  if (card.status === 'pending-delivery') return 'On its way to you';
  if (card.status === 'needs-activation') return 'Arrived, needs activating';
  return card.type === 'virtual' ? 'Virtual card for online shopping' : 'Physical debit';
}

/** Bottom-right label on the card face. */
export function cardKindLabel(card: Card) {
  if (card.disposable) return 'Single-use';
  return card.type === 'virtual' ? 'Virtual' : 'Debit';
}

/** Small status pill on the card, e.g. "Active", "Frozen", "Expires in 23h". */
export function cardBadge(card: Card, now: number) {
  if (card.disposable && card.expiresAt) {
    const hours = Math.ceil((new Date(card.expiresAt).getTime() - now) / 3_600_000);
    return hours <= 0 ? 'Expired' : `Expires in ${hours}h`;
  }
  if (card.frozen) return 'Frozen';
  if (card.status === 'pending-delivery') return 'Arriving';
  if (card.status === 'needs-activation') return 'Activate';
  return 'Active';
}

export function last4(card: Card) {
  return card.maskedPan.slice(-4);
}
