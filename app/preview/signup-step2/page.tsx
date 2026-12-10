'use client';

import { useState } from 'react';
import SignupShell from '@/components/signup/SignupShell';
import Step2Personal from '@/components/signup/Step2Personal';
import { emptySignupData, type SignupData } from '@/components/signup/types';

export default function PreviewSignup2() {
  const [data, setData] = useState<SignupData>(emptySignupData);
  return (
    <SignupShell onBack={() => {}}>
      <Step2Personal
        data={data}
        onUpdate={patch => setData(prev => ({ ...prev, ...patch }))}
        onBack={() => {}}
        onContinue={() => {}}
      />
    </SignupShell>
  );
}
