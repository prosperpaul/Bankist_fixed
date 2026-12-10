'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import SignupShell from './SignupShell';
import Step1Email from './Step1Email';
import Step2Personal from './Step2Personal';
import Step3Kyc from './Step3Kyc';
import Step4PhoneOtp from './Step4PhoneOtp';
import Step5Pin from './Step5Pin';
import Step6Success from './Step6Success';
import { emptySignupData, type SignupData } from './types';

interface SignupPageProps {
  existingUsernames: string[];
  onCancel: () => void;
  onGoToLogin: () => void;
  onCreateAccount: (account: Account) => void;
  onNotification: (msg: string) => void;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6;

function generateUsername(firstName: string, email: string, existing: string[]): string {
  const base =
    firstName.trim().toLowerCase().replace(/[^a-z0-9]/g, '') ||
    email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') ||
    'user';
  let candidate = `${base}10`;
  let suffix = 10;
  while (existing.includes(candidate)) {
    suffix += 1;
    candidate = `${base}${suffix}`;
  }
  return candidate;
}

export default function SignupPage({
  existingUsernames,
  onCancel,
  onGoToLogin,
  onCreateAccount,
  onNotification,
}: SignupPageProps) {
  const [step, setStep] = useState<Step>(1);
  const [data, setData] = useState<SignupData>(emptySignupData);
  const [username, setUsername] = useState<string>('');

  const update = (patch: Partial<SignupData>) => setData(prev => ({ ...prev, ...patch }));

  const completeSignup = (pin: string) => {
    const newAccount: Account = {
      owner:
        [data.firstName, data.lastName].filter(Boolean).join(' ') ||
        data.email.split('@')[0],
      username: generateUsername(data.firstName, data.email, existingUsernames),
      pin: Number(pin),
      transactions: [],
      interestRate: 1,
      balance: 0,
      interest: 0,
    };
    setUsername(newAccount.username);
    setData(prev => ({ ...prev, pin }));
    onCreateAccount(newAccount);
    setStep(6);
  };

  const handleBack = () => {
    if (step === 1) onCancel();
    else setStep(prev => (prev - 1) as Step);
  };

  return (
    <SignupShell onBack={handleBack}>
      {step === 1 && (
        <Step1Email
          email={data.email}
          onEmailChange={v => update({ email: v })}
          onContinue={() => setStep(2)}
          onGoToLogin={onGoToLogin}
        />
      )}

      {step === 2 && (
        <Step2Personal
          data={data}
          onUpdate={update}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <Step3Kyc
          onBack={() => setStep(2)}
          onContinue={() => setStep(4)}
          onSaveAndExit={() => {
            onNotification('Application saved as draft.');
            onCancel();
          }}
        />
      )}

      {step === 4 && (
        <Step4PhoneOtp
          phone={data.phone}
          onPhoneChange={v => update({ phone: v })}
          onBack={() => setStep(3)}
          onContinue={() => {
            update({ phoneVerified: true });
            setStep(5);
          }}
        />
      )}

      {step === 5 && <Step5Pin onBack={() => setStep(4)} onContinue={completeSignup} />}

      {step === 6 && <Step6Success data={data} username={username} onGoToLogin={onGoToLogin} />}
    </SignupShell>
  );
}
