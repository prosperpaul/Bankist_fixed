import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './db';

// === Configuration ===
const COOKIE_NAME = 'bankist_session';
const SESSION_DAYS = 7;
const BCRYPT_ROUNDS = 10; // cost factor; 10 takes ~100ms to hash, which is fine for a 4-digit PIN

// === PIN hashing ===
// We hash the PIN even though it's only 4 digits, because plaintext PINs in the
// DB would mean a leaked backup = every user's PIN exposed. bcrypt also rate-limits
// brute force naturally (each guess costs ~100ms).
export function hashPin(pin: string | number): Promise<string> {
  return bcrypt.hash(String(pin), BCRYPT_ROUNDS);
}

export function verifyPin(pin: string | number, hash: string): Promise<boolean> {
  return bcrypt.compare(String(pin), hash);
}

// === Session token ===
// 32 bytes of crypto-random = 64 hex chars. Unguessable.
function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

// Create a session row and set the cookie. Call this after a successful
// login or signup. Returns the user so the caller can return it to the client.
export async function createSession(userId: string) {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: { token, userId, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,           // JS in the browser cannot read it (XSS-resistant)
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',          // sent on normal navigation, blocked on cross-site POSTs (CSRF-resistant)
    path: '/',
    expires: expiresAt,
  });
}

// Read the session cookie, validate it, and return the user — or null if logged out.
// Used by every protected API route and by the server component for the home page.
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: { include: { accounts: true } } },
  });

  if (!session) return null;
  if (session.expiresAt < new Date()) {
    // Expired — clean up the stale row.
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return session.user;
}

// Delete the session row and clear the cookie. Logout.
export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  cookieStore.delete(COOKIE_NAME);
}
