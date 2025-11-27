'use client';

import { useState, useEffect, useCallback } from 'react';
import { Account } from '@/lib/types';
import { initialAccounts } from '@/lib/data';
import LoginForm from '@/components/LoginForm';
import Dashboard from '@/components/Dashboard';
import Notification from '@/components/Notification';

export default function BankistApp() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [currentAccount, setCurrentAccount] = useState<Account | null>(null);
  const [notification, setNotification] = useState('');
  const [timer, setTimer] = useState(300);

  // Logout Timer
  useEffect(() => {
    if (!currentAccount) return;

    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          handleLogout();
          showNotification('You have been logged out due to inactivity.');
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentAccount]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleLogin = (account: Account) => {
    setCurrentAccount(account);
    setTimer(300);
  };

  const handleLogout = useCallback(() => {
    setCurrentAccount(null);
    setTimer(300);
  }, []);

  const handleTransfer = (data: { to: string; amount: number }) => {
    if (!currentAccount) return;

    const recipient = accounts.find(acc => acc.username === data.to);

    if (!recipient) {
      showNotification('Recipient not found');
      return;
    }

    if (data.amount <= 0 || data.amount > currentAccount.balance) {
      showNotification('Invalid transfer amount');
      return;
    }

    if (recipient.username === currentAccount.username) {
      showNotification('Cannot transfer to yourself');
      return;
    }

    setAccounts(prevAccounts =>
      prevAccounts.map(acc => {
        if (acc.username === currentAccount.username) {
          return {
            ...acc,
            transactions: [...acc.transactions, -data.amount],
            balance: acc.balance - data.amount,
          };
        }
        if (acc.username === recipient.username) {
          return {
            ...acc,
            transactions: [...acc.transactions, data.amount],
            balance: acc.balance + data.amount,
          };
        }
        return acc;
      })
    );

    setCurrentAccount(prev => {
      if (!prev) return null;
      return {
        ...prev,
        transactions: [...prev.transactions, -data.amount],
        balance: prev.balance - data.amount,
      };
    });

    showNotification(`Transferred €${data.amount} to ${recipient.owner}`);
    setTimer(300);
  };

  const handleLoan = (data: { amount: number }) => {
    if (!currentAccount) return;

    if (data.amount <= 0) {
      showNotification('Invalid loan amount');
      return;
    }

    const interest = data.amount * (currentAccount.interestRate / 100);
    const total = data.amount + interest;

    setAccounts(prevAccounts =>
      prevAccounts.map(acc =>
        acc.username === currentAccount.username
          ? {
              ...acc,
              transactions: [...acc.transactions, total],
              balance: acc.balance + total,
              interest: acc.interest + interest,
            }
          : acc
      )
    );

    setCurrentAccount(prev => {
      if (!prev) return null;
      return {
        ...prev,
        transactions: [...prev.transactions, total],
        balance: prev.balance + total,
        interest: prev.interest + interest,
      };
    });

    showNotification(`Loan approved! €${total.toFixed(2)} credited`);
    setTimer(300);
  };

  const handleCloseAccount = (data: { username: string; pin: number }) => {
    if (!currentAccount) return;

    if (data.username === currentAccount.username && data.pin === currentAccount.pin) {
      setAccounts(prevAccounts =>
        prevAccounts.filter(acc => acc.username !== currentAccount.username)
      );
      showNotification('Account closed successfully');
      setCurrentAccount(null);
    } else {
      showNotification('Incorrect credentials');
    }
  };

  if (!currentAccount) {
    return (
      <>
        <LoginForm
          accounts={accounts}
          onLogin={handleLogin}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  return (
    <>
      <Dashboard
        currentAccount={currentAccount}
        timer={timer}
        onLogout={handleLogout}
        onTransfer={handleTransfer}
        onLoan={handleLoan}
        onCloseAccount={handleCloseAccount}
      />
      <Notification message={notification} />
    </>
  );
}