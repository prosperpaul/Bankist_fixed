import type { Account } from './types';

// Shape of the DB user once it's been loaded with accounts + their transactions.
type DbUserWithAccounts = {
  username: string;
  fullName: string;
  accounts: Array<{
    balance: { toString(): string } | number;
    interestRate: { toString(): string } | number;
    transactions: Array<{ amount: { toString(): string } | number }>;
  }>;
};

// Converts a DB user (with their primary account loaded) into the legacy
// Account shape the frontend components expect. The PIN is intentionally
// returned as 0 — we'll add a /api/auth/verify-pin endpoint in the next step
// and migrate components off of `currentAccount.pin` then.
export function accountToClientShape(user: DbUserWithAccounts): Account {
  const acc = user.accounts[0]; // primary account, the only one for now
  if (!acc) {
    throw new Error('User has no primary account — should never happen after signup');
  }

  // Prisma's Decimal serializes via .toString(); convert to number for the
  // frontend (max ~1e15 fits safely in a JS number with 2 decimal places).
  const num = (v: { toString(): string } | number) =>
    typeof v === 'number' ? v : Number(v.toString());

  return {
    owner: user.fullName,
    username: user.username,
    transactions: acc.transactions.map(t => num(t.amount)),
    interestRate: num(acc.interestRate),
    pin: 0, // sentinel — UI shouldn't be comparing against this; we'll fix in Phase 2b
    balance: num(acc.balance),
    interest: 0, // computed elsewhere or removed later
  };
}
