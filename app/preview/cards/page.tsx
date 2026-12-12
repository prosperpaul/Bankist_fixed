'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import CardsPage from '@/components/cards/CardsPage';
import VerifyCodeScreen from '@/components/cards/VerifyCodeScreen';
import { getCardsFor, initialAccounts } from '@/lib/data';
import type { Card } from '@/lib/types';

// Preview of the Cards screens without logging in.
// /preview/cards              -> cards list
// /preview/cards?card=0       -> details of the first card
// /preview/cards?card=0&frozen=1 -> same card, frozen
// /preview/cards?verify=1     -> "Enter your 6-digit code"
const account = initialAccounts[0];

function Preview() {
  const params = useSearchParams();
  const cardIndex = params.get('card');
  const [cards, setCards] = useState<Card[]>(() =>
    getCardsFor(account).map((c, i) =>
      params.get('frozen') && String(i) === cardIndex ? { ...c, frozen: true } : c,
    ),
  );

  if (params.get('verify')) {
    return <VerifyCodeScreen sentTo="4821" onBack={() => {}} onVerified={() => {}} />;
  }

  return (
    <CardsPage
      key={cardIndex ?? "list"}
      currentAccount={account}
      cards={cards}
      onUpdateCards={updater => setCards(prev => updater(prev))}
      onBack={() => {}}
      onNotification={() => {}}
      onTrackDelivery={() => {}}
      onActivateCard={() => {}}
      onReplaceCard={() => {}}
      onNavigate={() => {}}
      initialCardId={cardIndex !== null ? cards[Number(cardIndex)]?.id : undefined}
    />
  );
}

export default function PreviewCards() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
