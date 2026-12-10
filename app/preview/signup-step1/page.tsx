'use client';

// Preview-only route for screenshotting Step 1 in isolation.
// Safe to delete after the signup redesign is done.

import { useState } from 'react';
import SignupShell from '@/components/signup/SignupShell';
import Step1Email from '@/components/signup/Step1Email';

export default function PreviewSignup1() {
  const [email, setEmail] = useState('');
  return (
    <SignupShell onBack={() => {}}>
      <Step1Email
        email={email}
        onEmailChange={setEmail}
        onContinue={() => {}}
        onGoToLogin={() => {}}
      />
    </SignupShell>
  );
}
