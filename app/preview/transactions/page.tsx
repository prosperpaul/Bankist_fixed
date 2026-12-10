'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import TransactionsPage from '@/components/transactions/TransactionsPage';
import { initialAccounts } from '@/lib/data';

// Preview of Transactions without logging in.
// /preview/transactions          -> list
// /preview/transactions?open=6   -> details of the newest transaction
function Preview() {
  const params = useSearchParams();
  const open = params.get('open');
  return (
    <TransactionsPage
      key={open ?? 'list'}
      currentAccount={initialAccounts[0]}
      onNavigate={() => {}}
      initialKey={open !== null ? Number(open) : undefined}
    />
  );
}

export default function PreviewTransactions() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
