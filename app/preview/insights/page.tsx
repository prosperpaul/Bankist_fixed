'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import InsightsPage from '@/components/insights/InsightsPage';
import { initialAccounts } from '@/lib/data';
import type { Range } from '@/lib/insights';

// Preview of Insights without logging in.
// /preview/insights            -> this month
// /preview/insights?range=1y   -> 3m, 6m or 1y
function Preview() {
  const range = (useSearchParams().get('range') ?? 'month') as Range;
  return <InsightsPage key={range} currentAccount={initialAccounts[0]} onNavigate={() => {}} initialRange={range} />;
}

export default function PreviewInsights() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
