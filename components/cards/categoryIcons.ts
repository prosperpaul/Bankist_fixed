import { Car, CircleDollarSign, Film, Receipt, ShoppingBag, User, Utensils, Wallet, type LucideIcon } from 'lucide-react';
import type { TransactionCategory } from '@/lib/types';

// One thin line icon per spending category (Tidewater: 1.75px strokes).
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
