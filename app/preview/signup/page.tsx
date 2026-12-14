'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SignupPage from '@/components/signup/SignupPage';

// Preview of Create account without touching the database.
// /preview/signup          -> step 1 (email)
// /preview/signup?step=5   -> any step, 1 to 6
function Preview() {
  const step = Number(useSearchParams().get('step') ?? 1);
  return (
    <SignupPage
      key={step}
      initialStep={step}
      onCancel={() => {}}
      onCreate={async req => ({
        ok: true,
        account: {
          owner: req.fullName,
          username: req.username,
          transactions: [],
          interestRate: 1.2,
          pin: 0,
          balance: 0,
          interest: 0,
        },
      })}
      onFinish={() => {}}
    />
  );
}

export default function PreviewSignup() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
