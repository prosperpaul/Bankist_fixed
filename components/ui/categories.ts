import { Car, CircleDollarSign, Film, Receipt, ShoppingBag, User, Utensils, Wallet, type LucideIcon } from 'lucide-react';
import type { TransactionCategory, TransactionChannel } from '@/lib/types';

// One thin line icon and a sentence-case label per spending category.
export const categoryIcons: Record<TransactionCategory, LucideIcon> = {
  food: Utensils,
  shopping: ShoppingBag,
  transport: Car,
  income: Wallet,
  bills: Receipt,
  entertainment: Film,
  transfer: User,
  other: CircleDollarSign,
};

export const categoryLabels: Record<TransactionCategory, string> = {
  food: 'Dining',
  shopping: 'Shopping',
  transport: 'Transport',
  income: 'Income',
  bills: 'Bills',
  entertainment: 'Entertainment',
  transfer: 'Transfer',
  other: 'Other',
};

export const channelLabels: Record<TransactionChannel, string> = {
  card: 'Cards',
  transfer: 'Transfers',
  bill: 'Bills',
};
