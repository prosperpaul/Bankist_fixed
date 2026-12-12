import { NextResponse } from 'next/server';
import { getCurrentUser, verifyPin } from '@/lib/auth';

// Confirms the signed-in user's passcode before a sensitive action (e.g. a
// transfer). The browser never receives the passcode itself.
//
// 3 wrong tries pause checks for that user for 5 minutes. Kept in server memory
// for now, like the login limit.
const MAX_ATTEMPTS = 3;
const LOCK_MS = 5 * 60 * 1000;
const attempts = new Map<string, { count: number; lockedUntil: number }>();

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const pin = body?.pin;
  if (typeof pin !== 'string' || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: 'Passcode must be 4 digits' }, { status: 400 });
  }

  const entry = attempts.get(user.id);
  if (entry && entry.lockedUntil > Date.now()) {
    const retryAfter = Math.ceil((entry.lockedUntil - Date.now()) / 1000);
    return NextResponse.json({ ok: false, locked: true, retryAfter }, { status: 429 });
  }

  if (await verifyPin(pin, user.pinHash)) {
    attempts.delete(user.id);
    return NextResponse.json({ ok: true });
  }

  const count = (entry && entry.lockedUntil === 0 ? entry.count : 0) + 1;
  if (count >= MAX_ATTEMPTS) {
    attempts.set(user.id, { count, lockedUntil: Date.now() + LOCK_MS });
    return NextResponse.json({ ok: false, locked: true, retryAfter: LOCK_MS / 1000 }, { status: 429 });
  }
  attempts.set(user.id, { count, lockedUntil: 0 });
  return NextResponse.json({ ok: false, attemptsLeft: MAX_ATTEMPTS - count }, { status: 401 });
}
