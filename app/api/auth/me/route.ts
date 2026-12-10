import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { accountToClientShape } from '@/lib/serialize';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ account: null });

  // getCurrentUser only loads accounts (no transactions). Reload with txs for client.
  const full = await prisma.user.findUnique({
    where: { id: user.id },
    include: { accounts: { include: { transactions: { orderBy: { createdAt: 'asc' } } } } },
  });
  if (!full) return NextResponse.json({ account: null });

  return NextResponse.json({ account: accountToClientShape(full) });
}
