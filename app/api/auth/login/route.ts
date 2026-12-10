import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPin, createSession } from '@/lib/auth';
import { accountToClientShape } from '@/lib/serialize';

// === Wrong-passcode limit ===
// After MAX_ATTEMPTS wrong passcodes for a username, that username is paused for
// LOCK_MS. Counted per username (lowercased), whether or not the user exists, so
// the replies never reveal which usernames are real.
//
// Kept in server memory for now: it resets when the server restarts, and on
// Vercel each server instance keeps its own count. The permanent version stores
// failedAttempts / lockedUntil on the User row (needs a database migration).
const MAX_ATTEMPTS = 3;
const LOCK_MS = 5 * 60 * 1000;
const attempts = new Map<string, { count: number; lockedUntil: number }>();

function lockInfo(key: string) {
  const entry = attempts.get(key);
  if (!entry) return null;
  if (entry.lockedUntil && entry.lockedUntil > Date.now()) return entry;
  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    attempts.delete(key); // lock has expired: start fresh
    return null;
  }
  return entry;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const { username, pin } = body;
  if (typeof username !== 'string' || (typeof pin !== 'number' && typeof pin !== 'string')) {
    return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
  }

  const key = username.trim().toLowerCase();
  const current = lockInfo(key);
  if (current?.lockedUntil) {
    const retryAfter = Math.ceil((current.lockedUntil - Date.now()) / 1000);
    return NextResponse.json(
      { error: 'Too many wrong passcodes. Try again later.', retryAfter },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const user = await prisma.user.findUnique({
    where: { username: key },
    include: { accounts: { include: { transactions: { orderBy: { createdAt: 'asc' } } } } },
  });

  // Always run bcrypt even on missing user so we don't leak "user exists" via timing.
  const ok = user ? await verifyPin(pin, user.pinHash) : await verifyPin('0000', '$2a$10$placeholderplaceholderplaceholderplaceholderplaceholderpla');

  if (!user || !ok) {
    const count = (current?.count ?? 0) + 1;
    if (count >= MAX_ATTEMPTS) {
      attempts.set(key, { count, lockedUntil: Date.now() + LOCK_MS });
      const retryAfter = Math.ceil(LOCK_MS / 1000);
      return NextResponse.json(
        { error: 'Too many wrong passcodes. Try again later.', retryAfter },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } },
      );
    }
    attempts.set(key, { count, lockedUntil: 0 });
    return NextResponse.json(
      { error: 'Invalid username or passcode', attemptsLeft: MAX_ATTEMPTS - count },
      { status: 401 },
    );
  }

  attempts.delete(key);
  await createSession(user.id);
  return NextResponse.json({ account: accountToClientShape(user) });
}
