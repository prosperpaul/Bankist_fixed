'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SecuritySettingsPage, { type SheetName } from '@/components/security/SecuritySettingsPage';
import { initialAccounts } from '@/lib/data';

// Preview of Security & settings without logging in.
// /preview/security?sheet=pin   -> open a sheet: 2fa, pin, devices, currency, close
function Preview() {
  const sheet = (useSearchParams().get('sheet') as SheetName | null) ?? null;
  return (
    <SecuritySettingsPage
      key={sheet ?? 'none'}
      currentAccount={initialAccounts[0]}
      initialSheet={sheet}
      onBack={() => {}}
      onNavigate={() => {}}
      onPinChanged={() => {}}
      onCloseAccount={() => {}}
    />
  );
}

export default function PreviewSecurity() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
