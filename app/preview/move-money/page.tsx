'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import MoveMoneyPage from '@/components/move-money/MoveMoneyPage';
import { initialAccounts } from '@/lib/data';

// Preview of Move money without logging in (demo passcode 1111).
// /preview/move-money                 -> hub
// /preview/move-money?step=recipient  -> Send money
// /preview/move-money?step=amount     -> amount (to Jessica, ₦25,000)
// /preview/move-money?step=review     -> Review transfer
// /preview/move-money?step=sent       -> Transfer sent
const account = { ...initialAccounts[0], balance: 384000 };

function Preview() {
  const step = useSearchParams().get('step');
  return (
    <MoveMoneyPage
      key={step ?? 'hub'}
      currentAccount={account}
      onNavigate={() => {}}
      onSend={() => {}}
      startAt={step === 'recipient' ? 'recipient' : 'hub'}
      previewStep={step === 'amount' || step === 'review' || step === 'sent' ? step : undefined}
    />
  );
}

export default function PreviewMoveMoney() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
