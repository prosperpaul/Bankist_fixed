'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import { initialAccounts } from '@/lib/data';
import { Toast, useToast } from '@/components/ui/Toast';
import SignupShell from './SignupShell';
import { AboutStep, DoneStep, EmailStep, IdentityStep, PasscodeStep, PhoneStep } from './SignupSteps';
import { emptySignupData, type SignupData } from './types';

/** What the server said when asked to open the account. */
export type CreateResult = { ok: true; account: Account } | { ok: false; taken?: boolean; error: string };

export type NewAccountRequest = {
  username: string;
  pin: string;
  fullName: string;
  email: string;
  phone: string;
};

const STEPS = 5;

// Demo usernames are reserved: the login screen checks those in the browser.
const demoUsernames = new Set(initialAccounts.map(a => a.username));

/** "adaeze10", then "adaeze11"… for the given try, skipping demo usernames. */
function usernameFor(data: SignupData, attempt: number) {
  const base =
    data.firstName.trim().toLowerCase().replace(/[^a-z0-9]/g, '') ||
    data.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') ||
    'user';
  let n = 10 + attempt;
  while (demoUsernames.has(`${base.slice(0, 16)}${n}`)) n += 5;
  return `${base.slice(0, 16)}${n}`;
}

export default function SignupPage({
  onCancel,
  onCreate,
  onFinish,
  initialStep = 1,
}: {
  onCancel: () => void;
  /** Ask the server to open the account. */
  onCreate: (req: NewAccountRequest) => Promise<CreateResult>;
  /** Signed in: go to the app with this account. */
  onFinish: (account: Account) => void;
  /** Start on a later step (used by the preview page). */
  initialStep?: number;
}) {
  const [step, setStep] = useState(initialStep);
  const [data, setData] = useState<SignupData>(emptySignupData);
  const [created, setCreated] = useState<Account | null>(null);
  const { toast, show, clear } = useToast();

  const update = (patch: Partial<SignupData>) => setData(prev => ({ ...prev, ...patch }));
  const next = () => setStep(s => s + 1);

  // Returns a message to show on the passcode screen, or null when it worked.
  const create = async (pin: string): Promise<string | null> => {
    const fullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ');
    for (let attempt = 0; attempt < 5; attempt++) {
      const result = await onCreate({
        username: usernameFor(data, attempt),
        pin,
        fullName,
        email: data.email.trim(),
        phone: `+234${data.phone}`,
      });
      if (result.ok) {
        setCreated(result.account);
        setStep(STEPS + 1);
        return null;
      }
      if (!result.taken) return result.error;
      // Username taken: try the next number.
    }
    return "We couldn't find a free username. Try again in a moment.";
  };

  if (created) {
    return (
      <SignupShell step={0} total={STEPS} onHelp={() => show('Stuck? Once you’re in, Help & support can chat with you.')}>
        <DoneStep firstName={data.firstName.trim()} username={created.username} onStart={() => onFinish(created)} />
        <Toast toast={toast} onClose={clear} />
      </SignupShell>
    );
  }

  return (
    <SignupShell
      step={step}
      total={STEPS}
      onBack={() => (step === 1 ? onCancel() : setStep(s => s - 1))}
      onHelp={() => show('Stuck? Once you’re in, Help & support can chat with you.')}
    >
      <div key={step} className="tw-slide-in">
        {step === 1 && <EmailStep data={data} onUpdate={update} onNext={next} onLogin={onCancel} />}
        {step === 2 && <AboutStep data={data} onUpdate={update} onNext={next} />}
        {step === 3 && <IdentityStep data={data} onUpdate={update} onNext={next} />}
        {step === 4 && <PhoneStep data={data} onUpdate={update} onNext={next} />}
        {step === 5 && <PasscodeStep onCreate={create} />}
      </div>
      <Toast toast={toast} onClose={clear} />
    </SignupShell>
  );
}
