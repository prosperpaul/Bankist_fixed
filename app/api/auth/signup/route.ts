import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPin, createSession } from '@/lib/auth';
import { accountToClientShape } from '@/lib/serialize';
import { weakPinReason } from '@/lib/pinRules';
import { initialAccounts } from '@/lib/data';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const { username, pin, fullName, email, phone } = body;

  // Minimal validation — we'll harden this later with zod.
  if (typeof username !== 'string' || !/^[a-z0-9_]{3,20}$/i.test(username)) {
    return NextResponse.json({ error: 'Username must be 3–20 letters/digits/underscores.' }, { status: 400 });
  }
  if (!/^\d{4}$/.test(String(pin))) {
    return NextResponse.json({ error: 'PIN must be 4 digits.' }, { status: 400 });
  }
  const weak = weakPinReason(String(pin));
  if (weak) return NextResponse.json({ error: weak }, { status: 400 });
  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    return NextResponse.json({ error: 'Full name required.' }, { status: 400 });
  }

  // Demo usernames are reserved: the login screen checks those in the browser.
  const isDemo = initialAccounts.some(a => a.username === username.toLowerCase());
  const existing = isDemo || (await prisma.user.findUnique({ where: { username: username.toLowerCase() } }));
  if (existing) {
    return NextResponse.json({ error: 'Username taken.' }, { status: 409 });
  }

  // Emails are unique in the database: say so plainly instead of failing with a 500.
  if (typeof email === 'string' && email.trim()) {
    const emailUsed = await prisma.user.findFirst({ where: { email: { equals: email.trim(), mode: 'insensitive' } } });
    if (emailUsed) {
      return NextResponse.json({ error: 'An account already uses this email. Log in, or reset your passcode from the login screen.' }, { status: 400 });
    }
  }

  const pinHash = await hashPin(String(pin));

  // Create user + their first account in one go.
  const user = await prisma.user.create({
    data: {
      username: username.toLowerCase(),
      pinHash,
      fullName: fullName.trim(),
      email: typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null,
      phone: phone || null,
      accounts: { create: {} }, // creates one Account with default balance/currency/rate
    },
    include: { accounts: { include: { transactions: true } } },
  });

  await createSession(user.id);

  return NextResponse.json({ account: accountToClientShape(user) });
}
