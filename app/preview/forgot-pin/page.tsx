'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ForgotPinPage from '@/components/forgot-pin/ForgotPinPage';

// Preview of Forgot passcode without the database: any details work,
// and the code is always 123456.
// /preview/forgot-pin   (?step=4 for the finished screen)
function Preview() {
  const step = Number(useSearchParams().get('step') ?? 1);
  return (
    <ForgotPinPage
      key={step}
      initialStep={step}
      onClose={() => {}}
      send={async body => {
        await new Promise(r => setTimeout(r, 400));
        if (body.step === 'start') return { ok: true, ticket: 'preview', demoCode: '123456' };
        if (body.code !== '123456') return { ok: false, error: 'That code doesn’t match. 2 tries left.' };
        return { ok: true, username: 'adaeze10' };
      }}
    />
  );
}

export default function PreviewForgotPin() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
