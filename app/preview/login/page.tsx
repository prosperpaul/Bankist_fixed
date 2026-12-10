'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';

// Preview of the Login screen without the rest of the app.
// /preview/login          -> username view
// /preview/login?demo=1   -> "Try a demo account" view
function Preview() {
  const params = useSearchParams();
  return (
    <LoginForm
      initialMode={params.get('demo') ? 'demo' : 'username'}
      onLogin={() => {}}
      onNotification={m => console.log(m)}
      onSignup={() => {}}
      onForgotPin={() => {}}
    />
  );
}

export default function PreviewLogin() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
