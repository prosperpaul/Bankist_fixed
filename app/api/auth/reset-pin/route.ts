import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPin, verifyPin } from '@/lib/auth';
import { clearAttempts, lockedFor, recordFailure } from '@/lib/pinAttempts';
import { weakPinReason } from '@/lib/pinRules';

// Forgot passcode, in three steps:
//   start  { email, phone }          -> { ticket, demoCode }
//   check  { ticket, code }          -> { ok }
//   reset  { ticket, code, newPin }  -> { ok }
//
// The code isn't stored anywhere. The "ticket" is userId.expiry.signature, where
// the signature is an HMAC of (userId, expiry, code) keyed with the user's current
// passcode hash. The browser never sees that hash, so it can't forge a ticket, and
// once the passcode changes every old ticket stops working: single use for free.
//
// There's no email or SMS service yet, so the code is returned as `demoCode` and
// shown on screen. Asking for email AND phone keeps that from letting anyone who
// knows an email address take over the account.

const CODE_TTL_MS = 10 * 60 * 1000;

const sign = (key: string, userId: string, expires: number, code: string) =>
  createHmac('sha256', key).update(`${userId}.${expires}.${code}`).digest('base64url');

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

const waitMessage = (seconds: number) => `Too many tries. Try again in ${Math.ceil(seconds / 60)} min.`;

/** The user a ticket+code belongs to, or a reason it doesn't work. */
async function redeem(ticket: unknown, code: unknown) {
  if (typeof ticket !== 'string' || typeof code !== 'string' || !/^\d{6}$/.test(code)) return { error: 'Enter the 6-digit code' };
  const [userId, expiresRaw, signature] = ticket.split('.');
  const expires = Number(expiresRaw);
  if (!userId || !signature || !Number.isFinite(expires)) return { error: 'This reset link is broken. Start again.' };
  if (expires < Date.now()) return { error: 'That code has expired. Send a new one.' };

  const key = `reset:${userId}`;
  const wait = lockedFor(key);
  if (wait) return { error: waitMessage(wait), status: 429 };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const expected = user ? Buffer.from(sign(user.pinHash, userId, expires, code)) : null;
  const given = Buffer.from(signature);
  if (!user || !expected || expected.length !== given.length || !timingSafeEqual(expected, given)) {
    const result = recordFailure(key);
    if (result.locked) return { error: waitMessage(result.retryAfter), status: 429 };
    return { error: `That code doesn't match. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? 'try' : 'tries'} left.` };
  }
  return { user, key };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return fail('Invalid request');

  if (body.step === 'start') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.replace(/\D/g, '').replace(/^0/, '') : '';
    if (!email || !/^[789][01]\d{8}$/.test(phone)) return fail('Enter your email and mobile number');

    const key = `reset-start:${email}`;
    const wait = lockedFor(key);
    if (wait) return fail(waitMessage(wait), 429);

    const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
    if (!user || user.phone?.replace(/\D/g, '').replace(/^234/, '') !== phone) {
      // One message for both cases, so this can't be used to check who banks here.
      const result = recordFailure(key);
      return fail(result.locked ? waitMessage(result.retryAfter) : 'Those details don’t match an account.', result.locked ? 429 : 400);
    }
    clearAttempts(key);

    const code = String(randomInt(100000, 1000000));
    const expires = Date.now() + CODE_TTL_MS;
    return NextResponse.json({ ok: true, ticket: `${user.id}.${expires}.${sign(user.pinHash, user.id, expires, code)}`, demoCode: code });
  }

  if (body.step === 'check' || body.step === 'reset') {
    const found = await redeem(body.ticket, body.code);
    if ('error' in found) return fail(found.error!, found.status);
    const { user, key } = found;

    if (body.step === 'check') return NextResponse.json({ ok: true });

    const newPin = body.newPin;
    if (typeof newPin !== 'string' || !/^\d{4}$/.test(newPin)) return fail('Passcodes are 4 digits');
    const weak = weakPinReason(newPin) ?? ((await verifyPin(newPin, user.pinHash)) ? 'Choose a passcode you haven’t used before' : null);
    if (weak) return fail(weak);

    // New passcode, and sign out everywhere in case someone else was in.
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { pinHash: await hashPin(newPin) } }),
      prisma.session.deleteMany({ where: { userId: user.id } }),
    ]);
    clearAttempts(key);
    clearAttempts(user.id);
    return NextResponse.json({ ok: true, username: user.username });
  }

  return fail('Unknown step');
}
