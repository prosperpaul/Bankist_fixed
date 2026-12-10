import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPin, createSession } from '@/lib/auth';
import { accountToClientShape } from '@/lib/serialize';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const { username, pin, fullName, email, phone } = body;

  // Minimal validation — we'll harden this later with zod.
  if (typeof username !== 'string' || !/^[a-z0-9_]{3,20}$/i.test(username)) {
    return NextResponse.json({ error: 'Username must be 3–20 letters/digits/underscores.' }, { status: 400 });
  }
  if (typeof pin !== 'number' && !/^\d{4}$/.test(String(pin))) {
    return NextResponse.json({ error: 'PIN must be 4 digits.' }, { status: 400 });
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    return NextResponse.json({ error: 'Full name required.' }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username: username.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: 'Username taken.' }, { status: 409 });
  }

  const pinHash = await hashPin(pin);

  // Create user + their first account in one go.
  const user = await prisma.user.create({
    data: {
      username: username.toLowerCase(),
      pinHash,
      fullName: fullName.trim(),
      email: email || null,
      phone: phone || null,
      accounts: { create: {} }, // creates one Account with default balance/currency/rate
    },
    include: { accounts: { include: { transactions: true } } },
  });

  await createSession(user.id);

  return NextResponse.json({ account: accountToClientShape(user) });
}
