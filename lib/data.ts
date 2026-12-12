import type {
  Account,
  Contact,
  Bill,
  Budget,
  Card,
  CardDelivery,
  Goal,
  GoalActivity,
  Loan,
  LoanPayment,
  MerchantStat,
  MonthlyTrendPoint,
  SubAccount,
  TransactionMeta,
} from './types';

export const initialAccounts: Account[] = [
  {
    owner: 'Jerry Smith',
    username: 'jerry10',
    transactions: [20000, 45000, -40000, 300000, -65000, -13000, 7000, 130000],
    interestRate: 1.2,
    pin: 1111,
    balance: 0,
    interest: 0,
  },
  {
    owner: 'Jessica Davis',
    username: 'davis10',
    transactions: [500000, 340000, -15000, -79000, -321000, -100000, 850000, -3000],
    interestRate: 1.5,
    pin: 2222,
    balance: 0,
    interest: 0,
  },
  {
    owner: 'Steven Thomas Williams',
    username: 'thomas10',
    transactions: [20000, -20000, 34000, -30000, -2000, 5000, 40000, -46000],
    interestRate: 0.7,
    pin: 3333,
    balance: 0,
    interest: 0,
  },
  {
    owner: 'Sarah Smith',
    username: 'sarah10',
    transactions: [43000, 100000, 70000, 5000, 9000],
    interestRate: 1,
    pin: 4444,
    balance: 0,
    interest: 0,
  },
];

initialAccounts.forEach(acc => {
  acc.balance = acc.transactions.reduce((a, b) => a + b, 0);
  acc.interest = 0;
});

// Sample merchants (Nigerian, to match the Tidewater designs).
const merchantPool: Array<Omit<TransactionMeta, 'date' | 'reference' | 'status'>> = [
  { merchant: 'Shoprite', category: 'shopping', icon: 'shopping_bag', note: 'Groceries', channel: 'card' },
  { merchant: 'Ikeja Electric', category: 'bills', icon: 'bolt', note: 'Prepaid meter', channel: 'bill' },
  { merchant: 'Bolt', category: 'transport', icon: 'local_taxi', note: 'Ride to Victoria Island', channel: 'card' },
  { merchant: 'MTN airtime', category: 'bills', icon: 'smartphone', note: 'VTU top-up', channel: 'bill' },
  { merchant: 'Chicken Republic', category: 'food', icon: 'restaurant', note: 'Refuel meal', channel: 'card' },
  { merchant: 'Netflix', category: 'entertainment', icon: 'movie', note: 'Monthly plan', channel: 'card' },
  { merchant: 'Jumia', category: 'shopping', icon: 'storefront', note: 'Online order', channel: 'card' },
  { merchant: 'Art Cafe Victoria Island', category: 'food', icon: 'local_cafe', note: 'Coffee and pastries', channel: 'card' },
  { merchant: 'DSTV', category: 'bills', icon: 'tv', note: 'Compact bouquet', channel: 'bill' },
  { merchant: 'Uber', category: 'transport', icon: 'local_taxi', note: 'Ride to Lekki Phase 1', channel: 'card' },
];

const senders = ['Jessica Davis', 'Steven Williams', 'Sarah Smith', 'Tunde Bakare'];

/** Same index always gives the same reference, so receipts stay stable. */
function referenceFor(transaction: number, index: number) {
  const n = Math.abs(Math.round(transaction * 7919) + index * 104729) % 10_000_000_000;
  return `BK-${String(n).padStart(10, '0')}`;
}

/**
 * Details for the transaction `index` days ago. The app stores only amounts,
 * so names, notes and times are generated from the position: the same
 * transaction always gets the same details.
 */
export function getTransactionMeta(transaction: number, index: number): TransactionMeta {
  const date = new Date();
  date.setDate(date.getDate() - index);
  date.setHours(8 + ((index * 5) % 12), (index * 17 + 4) % 60, 0, 0);
  const reference = referenceFor(transaction, index);

  if (transaction >= 100_000) {
    return {
      merchant: 'Salary credit',
      category: 'income',
      date,
      icon: 'payments',
      note: 'Bankist Payroll',
      channel: 'transfer',
      status: 'completed',
      reference,
    };
  }
  if (transaction > 0) {
    return {
      merchant: `Transfer from ${senders[index % senders.length]}`,
      category: 'transfer',
      date,
      icon: 'call_received',
      note: 'Lunch split',
      channel: 'transfer',
      status: 'completed',
      reference,
    };
  }
  const pick = merchantPool[index % merchantPool.length];
  // Bills from the last two days are still going through.
  const status = index <= 1 && pick.channel === 'bill' ? 'pending' : 'completed';
  return { ...pick, date, status, reference };
}

/**
 * The account's transactions, newest first, with their details filled in.
 * `key` is the position in `account.transactions` and never changes.
 */
export function getActivity(account: Account) {
  const list = account.transactions;
  return list
    .map((amount, i) => ({
      ...getTransactionMeta(amount, list.length - 1 - i),
      ...account.labels?.[i],
      amount,
      key: i,
    }))
    .reverse();
}

/** People you can send money to (sample data). */
export const contacts: Contact[] = [
  { name: 'Jessica Davis', username: 'davis10' },
  { name: 'Tunde Bakare', bank: 'GTBank', accountNumber: '0123456789' },
  { name: 'Chioma Okafor', bank: 'Access Bank', accountNumber: '0098765432' },
  { name: 'Steven Thomas Williams', username: 'thomas10' },
  { name: 'Sarah Smith', username: 'sarah10' },
  { name: 'Jerry Smith', username: 'jerry10' },
];

/** Nigerian banks for "Bank transfer". */
export const banks = ['Access Bank', 'First Bank', 'GTBank', 'Kuda', 'Moniepoint', 'OPay', 'UBA', 'Zenith Bank'];

/** Regular payments shown under "Scheduled and recurring". */
export const scheduledPayments = [
  { id: 'rent', name: 'Rent · Lekki Phase 1', schedule: 'Monthly · Next on 1st', amount: 450_000, icon: 'home' },
  { id: 'power', name: 'Ikeja Electric', schedule: 'Monthly · 15th', amount: 12_500, icon: 'bolt' },
];

export function deriveSubAccounts(account: Account): SubAccount[] {
  const checking = Math.round(account.balance * 0.65 * 100) / 100;
  const savings = Math.round(account.balance * 0.25 * 100) / 100;
  const investment = Math.round(account.balance * 0.1 * 100) / 100;

  return [
    {
      name: 'Checking Account',
      iban: 'DE89 •••• 4412',
      balance: checking,
      type: 'checking',
      icon: 'account_balance_wallet',
    },
    {
      name: 'Emergency Fund',
      iban: 'DE21 •••• 9831',
      balance: savings,
      type: 'savings',
      icon: 'savings',
    },
    {
      name: 'Investment Portfolio',
      iban: 'DE55 •••• 1102',
      balance: investment,
      type: 'investment',
      icon: 'payments',
    },
  ];
}

export const upcomingBills: Bill[] = [
  { id: '1', name: 'Internet & TV', amount: 59.9, dueInDays: 2, icon: 'wifi' },
  { id: '2', name: 'Electric Utility', amount: 84.0, dueInDays: 5, icon: 'bolt' },
];

// Mock loans shared across demo accounts for UI demonstration
const mockLoans: Loan[] = [
  {
    id: 'loan-1',
    name: 'Home Renovation',
    type: 'personal',
    icon: 'home_repair_service',
    principal: 30000,
    rate: 5.25,
    termMonths: 60,
    monthlyPayment: 569.84,
    remainingBalance: 10500,
    progressPercent: 65,
    startDate: new Date('2023-06-01'),
    nextPaymentDate: (() => {
      const d = new Date();
      d.setDate(12);
      if (d < new Date()) d.setMonth(d.getMonth() + 1);
      return d;
    })(),
  },
  {
    id: 'loan-2',
    name: 'Primary Residence',
    type: 'mortgage',
    icon: 'home',
    principal: 450000,
    rate: 3.45,
    termMonths: 360,
    monthlyPayment: 2007.35,
    remainingBalance: 401950,
    progressPercent: 12,
    startDate: new Date('2024-02-15'),
    nextPaymentDate: (() => {
      const d = new Date();
      d.setDate(15);
      if (d < new Date()) d.setMonth(d.getMonth() + 1);
      return d;
    })(),
  },
];

export function getLoansFor(_account: Account): Loan[] {
  return mockLoans;
}

const mockPayments: LoanPayment[] = [
  {
    id: 'p-1',
    loanId: 'loan-2',
    loanType: 'mortgage',
    description: 'Scheduled Payment',
    amount: 2007.35,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 11); return d; })(),
    isPrincipal: false,
  },
  {
    id: 'p-2',
    loanId: 'loan-1',
    loanType: 'personal',
    description: 'Extra Principal',
    amount: 500,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 18); return d; })(),
    isPrincipal: true,
  },
  {
    id: 'p-3',
    loanId: 'loan-1',
    loanType: 'personal',
    description: 'Scheduled Payment',
    amount: 569.84,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 26); return d; })(),
    isPrincipal: false,
  },
];

export function getRecentLoanPayments(): LoanPayment[] {
  return mockPayments;
}

// Analytics — budgets
export const monthlyBudgets: Budget[] = [
  { id: 'b-1', category: 'Food & Drink', icon: 'restaurant', spent: 480, limit: 600 },
  { id: 'b-2', category: 'Entertainment', icon: 'theater_comedy', spent: 160, limit: 200 },
  { id: 'b-3', category: 'Shopping', icon: 'shopping_bag', spent: 840, limit: 900 },
];

// Analytics — 6-month trend (mock)
export const monthlyTrend: MonthlyTrendPoint[] = [
  { month: 'NOV', amount: 3180 },
  { month: 'DEC', amount: 3650 },
  { month: 'JAN', amount: 3420 },
  { month: 'FEB', amount: 3890 },
  { month: 'MAR', amount: 3740 },
  { month: 'APR', amount: 4285 },
];

// Analytics — top merchants computed from account transactions
export function getTopMerchants(account: Account, limit = 5): MerchantStat[] {
  const byMerchant = new Map<string, { total: number; count: number; category: string }>();
  account.transactions.forEach((amount, i) => {
    if (amount >= 0) return;
    const meta = getTransactionMeta(amount, i);
    const entry = byMerchant.get(meta.merchant) ?? {
      total: 0,
      count: 0,
      category: meta.category,
    };
    entry.total += Math.abs(amount);
    entry.count += 1;
    byMerchant.set(meta.merchant, entry);
  });
  const arr: MerchantStat[] = [...byMerchant.entries()].map(([name, v]) => ({
    name,
    category: v.category.charAt(0).toUpperCase() + v.category.slice(1),
    total: v.total,
    transactionCount: v.count,
    iconText: name.charAt(0).toUpperCase(),
  }));
  arr.sort((a, b) => b.total - a.total);
  return arr.slice(0, limit);
}

// Goals — mock goals
const mockGoals: Goal[] = [
  {
    id: 'goal-1',
    name: 'New Home',
    icon: 'home',
    current: 84250,
    target: 125000,
    deadline: new Date('2027-06-15'),
    startedWith: 5000,
    monthlyAverage: 2450,
    totalBoosts: 12800,
    projectedEnd: new Date('2027-04-01'),
    featured: true,
    automations: {
      roundUps: { enabled: true, multiplier: 2 },
      recurring: { enabled: true, amount: 500, frequency: 'Every Friday' },
    },
  },
  {
    id: 'goal-2',
    name: 'Dream Wedding',
    description: 'Ceremony & Reception Fund',
    icon: 'favorite',
    current: 28400,
    target: 45000,
    deadline: new Date('2027-10-15'),
    startedWith: 0,
    monthlyAverage: 1200,
    totalBoosts: 0,
    monthsLeft: 18,
    savedThisMonth: 1200,
  },
  {
    id: 'goal-3',
    name: 'Emergency Fund',
    description: '6 Months Expenses Buffer',
    icon: 'health_and_safety',
    current: 35000,
    target: 35000,
    deadline: new Date('2026-01-01'),
    startedWith: 0,
    monthlyAverage: 0,
    totalBoosts: 0,
    completed: true,
  },
];

export function getGoalsFor(_account: Account): Goal[] {
  return mockGoals;
}

export function getGoalById(id: string): Goal | undefined {
  return mockGoals.find(g => g.id === id);
}

const mockGoalActivity: GoalActivity[] = [
  {
    id: 'ga-1',
    goalId: 'goal-1',
    goalName: 'New Home',
    goalColor: '#006b5a',
    type: 'Auto-transfer',
    amount: 2500,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 2); return d; })(),
  },
  {
    id: 'ga-2',
    goalId: 'goal-2',
    goalName: 'Dream Wedding',
    goalColor: '#27dfbe',
    type: 'One-time deposit',
    amount: 1200,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 4); return d; })(),
  },
  {
    id: 'ga-3',
    goalId: 'goal-1',
    goalName: 'New Home',
    goalColor: '#006b5a',
    type: 'Auto-transfer',
    amount: 2500,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 11); return d; })(),
  },
  {
    id: 'ga-4',
    goalId: 'goal-2',
    goalName: 'Dream Wedding',
    goalColor: '#27dfbe',
    type: 'Round-up boost',
    amount: 42,
    date: (() => { const d = new Date(); d.setDate(d.getDate() - 15); return d; })(),
  },
];

export function getGoalActivity(): GoalActivity[] {
  return mockGoalActivity;
}

// Cards — mock cards for the logged-in user
export function getCardsFor(account: Account): Card[] {
  const holder = account.owner.toUpperCase();
  return [
    {
      id: `${account.username}-card-1`,
      brandName: 'Bankist',
      type: 'physical',
      theme: 'black',
      maskedPan: '•••• •••• •••• 8824',
      fullPan: '4242 4242 4242 8824',
      cvv: '342',
      holder,
      expiry: '09/27',
      frozen: false,
      spendingLimit: 500000,
      spendingUsed: 186000,
      settings: {
        onlinePayments: true,
        contactless: true,
        atmWithdrawals: true,
        international: false,
      },
      status: 'active',
      skin: 'petrol',
    },
    {
      id: `${account.username}-card-2`,
      brandName: 'Bankist Virtual',
      type: 'virtual',
      theme: 'mint',
      maskedPan: '•••• •••• •••• 4119',
      fullPan: '4242 4242 4242 4119',
      cvv: '128',
      holder,
      expiry: '04/28',
      frozen: false,
      spendingLimit: 200000,
      spendingUsed: 35000,
      settings: {
        onlinePayments: true,
        contactless: false,
        atmWithdrawals: false,
        international: true,
      },
      status: 'active',
      skin: 'saffron',
    },
    {
      id: `${account.username}-card-3`,
      brandName: 'Bankist Infinite',
      type: 'physical',
      theme: 'black',
      maskedPan: '•••• •••• •••• 8842',
      fullPan: '4242 4242 4242 8842',
      cvv: '907',
      holder,
      expiry: '04/30',
      frozen: false,
      spendingLimit: 1000000,
      spendingUsed: 0,
      settings: {
        onlinePayments: true,
        contactless: true,
        atmWithdrawals: true,
      },
      status: 'pending-delivery',
      skin: 'lilac',
    },
  ];
}

export function getDeliveryFor(card: Card): CardDelivery {
  const now = new Date();
  const two = new Date(now);
  two.setDate(now.getDate() - 2);
  const one = new Date(now);
  one.setDate(now.getDate() - 1);
  const today = new Date(now);
  today.setHours(8, 22, 0, 0);
  const arrival = new Date(now);
  arrival.setDate(now.getDate() + 1);
  arrival.setHours(10, 30, 0, 0);

  return {
    cardId: card.id,
    recipient: card.holder.replace(/\b\w/g, c => c.toUpperCase()).replace(/\B\w/g, c => c.toLowerCase()),
    addressLine1: '24 Canary Wharf, Heron Quay',
    addressLine2: 'London, E14 4AB',
    addressType: 'Residential Delivery',
    estimatedArrival: arrival,
    currentStage: 'in-transit',
    events: [
      {
        id: 'e-1',
        stage: 'produced',
        title: 'Card produced',
        description: 'Your card was minted and encrypted with security protocols.',
        timestamp: two,
      },
      {
        id: 'e-2',
        stage: 'dispatched',
        title: 'Dispatched',
        description: 'Package handed over to our premium logistics partner.',
        timestamp: one,
      },
      {
        id: 'e-3',
        stage: 'in-transit',
        title: 'In transit',
        description: 'Your package is moving between sorting facilities.',
        timestamp: today,
      },
      {
        id: 'e-4',
        stage: 'out-for-delivery',
        title: 'Out for delivery',
        description: 'Estimated arrival tomorrow morning.',
        timestamp: arrival,
      },
    ],
  };
}
