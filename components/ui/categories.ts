import { Car, Film, ReceiptText, ShoppingBag, Shapes, User, Utensils, Wallet, type LucideIcon } from 'lucide-react';
import type { TransactionCategory, TransactionChannel } from '@/lib/types';

// One thin line icon and a sentence-case label per spending category.
export const categoryIcons: Record<TransactionCategory, LucideIcon> = {
  food: Utensils,
  shopping: ShoppingBag,
  transport: Car,
  income: Wallet,
  bills: ReceiptText,
  entertainment: Film,
  transfer: User,
  other: Shapes,
};

export const categoryLabels: Record<TransactionCategory, string> = {
  food: 'Food & dining',
  shopping: 'Shopping',
  transport: 'Transport & rides',
  income: 'Income',
  bills: 'Bills & utilities',
  entertainment: 'Entertainment',
  transfer: 'Transfers',
  other: 'Other',
};

export const channelLabels: Record<TransactionChannel, string> = {
  card: 'Cards',
  transfer: 'Transfers',
  bill: 'Bills',
};

/**
 * One fixed colour per spending category, used in charts. A category keeps
 * its colour whatever the time range or ranking. Checked for colour-blind
 * separation in this order (neighbours in the stacked bar), so keep the order.
 */
export const spendingOrder: TransactionCategory[] = ['food', 'shopping', 'bills', 'transfer', 'transport', 'entertainment', 'other'];
export const categoryColors: Record<TransactionCategory, string> = {
  food: '#008b9e',
  shopping: '#eaa11f',
  bills: '#6f5ad8',
  transfer: '#e0709f',
  transport: '#2f7fdc',
  entertainment: '#f47230',
  other: '#9aa6a8',
  income: '#9aa6a8',
};
