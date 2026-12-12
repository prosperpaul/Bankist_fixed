import { NextResponse } from 'next/server';
import { getCurrentUser, verifyPin } from '@/lib/auth';
import { clearAttempts, lockedFor, recordFailure } from '@/lib/pinAttempts';

// Confirms the signed-in user's passcode before a sensitive action (e.g. a
// transfer). The browser never receives the passcode itself.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const pin = body?.pin;
  if (typeof pin !== 'string' || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: 'Passcode must be 4 digits' }, { status: 400 });
  }

  const wait = lockedFor(user.id);
  if (wait) return NextResponse.json({ ok: false, locked: true, retryAfter: wait }, { status: 429 });

  if (await verifyPin(pin, user.pinHash)) {
    clearAttempts(user.id);
    return NextResponse.json({ ok: true });
  }
  const result = recordFailure(user.id);
  return NextResponse.json({ ok: false, ...result }, { status: result.locked ? 429 : 401 });
}
