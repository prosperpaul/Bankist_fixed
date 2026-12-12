'use client';

import MorePage from '@/components/more/MorePage';
import { initialAccounts } from '@/lib/data';

// Preview of the More page without logging in.
export default function PreviewMore() {
  return <MorePage currentAccount={initialAccounts[0]} timer={272} onNavigate={() => {}} />;
}
