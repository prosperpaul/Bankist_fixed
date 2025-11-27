import {Account } from './types.js';

export const initialAccounts: Account[] =[
  {
    owner:'Jerry smith',
    username:'jerry10',
    transactions:[200, 450, -400, 3000, -650, -130, 70, 1300],
    interestRate:1.2,
    pin:1111,
    balance:0,
    interest:0,
  },

  {
    owner: 'Jessica Davis',
    username: 'davis10',
    transactions: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
    interestRate: 1.5,
    pin: 2222,
    balance: 0,
    interest: 0,
  },
  {
    owner: 'Steven Thomas Williams',
    username: 'thomas10',
    transactions: [200, -200, 340, -300, -20, 50, 400, -460],
    interestRate: 0.7,
    pin: 3333,
    balance: 0,
    interest: 0,
  },
  {
    owner: 'Sarah Smith',
    username: 'sarah10',
    transactions: [430, 1000, 700, 50, 90],
    interestRate: 1,
    pin: 4444,
    balance: 0,
    interest: 0,
  },
];

// Initialize balances
initialAccounts.forEach(acc => {
  acc.balance = acc.transactions.reduce((a, b) => a + b, 0);
  acc.interest = 0;
});
