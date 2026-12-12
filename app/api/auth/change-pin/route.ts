import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser, hashPin, verifyPin } from '@/lib/auth';
import { clearAttempts, lockedFor, recordFailure } from '@/lib/pinAttempts';
import { weakPinReason } from '@/lib/pinRules';

// Changes the signed-in user's passcode. The current passcode must be right,
// and wrong guesses count towards the same limit as verify-pin.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const currentPin = body?.currentPin;
  const newPin = body?.newPin;
  if (typeof currentPin !== 'string' || !/^\d{4}$/.test(currentPin) || typeof newPin !== 'string' || !/^\d{4}$/.test(newPin)) {
    return NextResponse.json({ error: 'Passcodes must be 4 digits' }, { status: 400 });
  }

  const wait = lockedFor(user.id);
  if (wait) return NextResponse.json({ ok: false, locked: true, retryAfter: wait }, { status: 429 });

  if (!(await verifyPin(currentPin, user.pinHash))) {
    const result = recordFailure(user.id);
    return NextResponse.json({ ok: false, ...result }, { status: result.locked ? 429 : 401 });
  }
  clearAttempts(user.id);

  // Checked again here: the browser's checks can be skipped.
  const weak = newPin === currentPin ? 'Choose a passcode you haven’t used before' : weakPinReason(newPin);
  if (weak) return NextResponse.json({ ok: false, error: weak }, { status: 400 });

  await prisma.user.update({ where: { id: user.id }, data: { pinHash: await hashPin(newPin) } });
  return NextResponse.json({ ok: true });
}
