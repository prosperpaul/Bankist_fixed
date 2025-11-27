// lib/types.ts
export interface Account {
  owner: string;
  username: string;
  transactions: number[];
  interestRate: number;
  pin: number;
  balance: number;
  interest: number;
}

// Export a dummy to ensure it's treated as a module
export {};