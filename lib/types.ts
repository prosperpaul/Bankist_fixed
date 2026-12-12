export interface Account {
  owner: string;
  username: string;
  transactions: number[];
  /**
   * Extra details for specific transactions, keyed by their position in
   * `transactions` (e.g. a transfer's recipient name and note).
   */
  labels?: Record<number, Partial<TransactionMeta>>;
  interestRate: number;
  pin: number;
  balance: number;
  interest: number;
}

export type TransactionCategory =
  | 'food'
  | 'shopping'
  | 'transport'
  | 'income'
  | 'bills'
  | 'entertainment'
  | 'transfer'
  | 'other';

/** How the money moved: shown as a small tag ("Cards", "Transfers", "Bills"). */
export type TransactionChannel = 'card' | 'transfer' | 'bill';
export type TransactionStatus = 'completed' | 'pending';

export interface TransactionMeta {
  merchant: string;
  category: TransactionCategory;
  /** Date and time of the transaction. */
  date: Date;
  icon: string;
  /** Short description under the name, e.g. "Ride to Victoria Island". */
  note?: string;
  channel?: TransactionChannel;
  status?: TransactionStatus;
  /** Reference number shown on receipts, e.g. "BK-4820193311". */
  reference?: string;
}

export type SubAccountType = 'checking' | 'savings' | 'investment' | 'credit';

export interface SubAccount {
  name: string;
  iban: string;
  balance: number;
  type: SubAccountType;
  icon: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueInDays: number;
  icon: string;
}

export type LoanType = 'personal' | 'mortgage' | 'auto' | 'student' | 'business';

export interface Loan {
  id: string;
  name: string;
  type: LoanType;
  icon: string;
  principal: number;
  rate: number;
  termMonths: number;
  monthlyPayment: number;
  remainingBalance: number;
  progressPercent: number;
  startDate: Date;
  nextPaymentDate: Date;
}

export interface LoanPayment {
  id: string;
  loanId: string;
  loanType: LoanType;
  description: string;
  amount: number;
  date: Date;
  isPrincipal: boolean;
}

export interface Budget {
  id: string;
  category: string;
  icon: string;
  spent: number;
  limit: number;
}

export interface MerchantStat {
  name: string;
  category: string;
  total: number;
  transactionCount: number;
  iconUrl?: string;
  iconText: string;
}

export interface MonthlyTrendPoint {
  month: string;
  amount: number;
}

export interface Goal {
  id: string;
  name: string;
  description?: string;
  icon: string;
  current: number;
  target: number;
  deadline: Date;
  startedWith: number;
  monthlyAverage: number;
  totalBoosts: number;
  projectedEnd?: Date;
  featured?: boolean;
  completed?: boolean;
  monthsLeft?: number;
  savedThisMonth?: number;
  automations?: {
    roundUps: { enabled: boolean; multiplier: number };
    recurring: { enabled: boolean; amount: number; frequency: string };
  };
}

export interface GoalActivity {
  id: string;
  goalId: string;
  goalName: string;
  goalColor: string;
  type: string;
  amount: number;
  date: Date;
}

export type CardType = 'physical' | 'virtual';
export type CardTheme = 'black' | 'mint';
export type CardStatus = 'active' | 'pending-delivery' | 'needs-activation';

export interface CardSettings {
  onlinePayments: boolean;
  contactless: boolean;
  atmWithdrawals: boolean;
  /** Payments in foreign currencies. Off by default. */
  international?: boolean;
}

/** Tidewater card colours: Petrol Tide, Saffron Dune, Lilac Dusk. */
export type CardSkin = 'petrol' | 'saffron' | 'lilac';

export interface Card {
  id: string;
  brandName: string;
  type: CardType;
  theme: CardTheme;
  maskedPan: string;
  fullPan: string;
  cvv: string;
  holder: string;
  expiry: string;
  frozen: boolean;
  spendingLimit: number;
  spendingUsed: number;
  /** Most the card can spend in one day. Defaults to ₦250,000 (or the monthly limit, if lower). */
  dailyLimit?: number;
  settings: CardSettings;
  status?: CardStatus;
  /** Colour of the card. Falls back to its position in the list. */
  skin?: CardSkin;
  /** Single-use card that stops working at `expiresAt` (ISO date). */
  disposable?: boolean;
  expiresAt?: string;
}

export type DeliveryStage =
  | 'produced'
  | 'dispatched'
  | 'in-transit'
  | 'out-for-delivery'
  | 'delivered';

export interface DeliveryEvent {
  id: string;
  stage: DeliveryStage;
  title: string;
  description: string;
  timestamp: Date;
}

export interface CardDelivery {
  cardId: string;
  recipient: string;
  addressLine1: string;
  addressLine2: string;
  addressType: string;
  estimatedArrival: Date;
  currentStage: DeliveryStage;
  events: DeliveryEvent[];
}

/** Someone you can send money to. */
export interface Contact {
  name: string;
  /** Bankist users have a username (@tag); others have a bank + account number. */
  username?: string;
  bank?: string;
  accountNumber?: string;
}
