'use client';

import { useState, useEffect, useCallback } from 'react';

import type { Account, Card } from '@/lib/types';
import { getCardsFor } from '@/lib/data';
import LoginForm from '@/components/LoginForm';
import Dashboard from '@/components/Dashboard';
import LoanCenterPage from '@/components/loan/LoanCenterPage';
import LoanApplyPage from '@/components/loan/LoanApplyPage';
import SecuritySettingsPage from '@/components/security/SecuritySettingsPage';
import MorePage from '@/components/more/MorePage';
import ProfilePage from '@/components/settings/ProfilePage';
import NotificationsPage from '@/components/settings/NotificationsPage';
import PrivacyPage from '@/components/settings/PrivacyPage';
import LimitsPage from '@/components/settings/LimitsPage';
import PasskeysPage from '@/components/settings/PasskeysPage';
import LinkedAccountsPage from '@/components/settings/LinkedAccountsPage';
import InvestmentsPage from '@/components/investments/InvestmentsPage';
import SessionExpiredPage from '@/components/SessionExpiredPage';
import ForgotPinPage from '@/components/forgot-pin/ForgotPinPage';
import InsightsPage from '@/components/insights/InsightsPage';
import GoalsListPage from '@/components/goals/GoalsListPage';
import GoalDetailPage from '@/components/goals/GoalDetailPage';
import CardsPage from '@/components/cards/CardsPage';
import TrackCardDeliveryPage from '@/components/cards/TrackCardDeliveryPage';
import CardActivatePage from '@/components/cards/CardActivatePage';
import ReplaceCardPage from '@/components/cards/ReplaceCardPage';
import SignupPage from '@/components/signup/SignupPage';
import SupportPage from '@/components/support/SupportPage';
import RewardsPage from '@/components/rewards/RewardsPage';
import { getGoalById } from '@/lib/data';
import Notification from '@/components/Notification';
import TransactionsPage from '@/components/transactions/TransactionsPage';
import MoveMoneyPage, { type SentTransfer } from '@/components/move-money/MoveMoneyPage';
import type { NavTarget } from '@/components/layout/AppNav';

type View =
  | 'dashboard'
  | 'transfer'
  | 'loan-center'
  | 'loan-apply'
  | 'settings'
  | 'preferences'
  | 'more'
  | 'settings-profile'
  | 'settings-notifications'
  | 'settings-privacy'
  | 'settings-limits'
  | 'settings-passkeys'
  | 'settings-linked-accounts'
  | 'analytics'
  | 'goals'
  | 'cards'
  | 'support'
  | 'rewards'
  | 'investments'
  | 'transactions'
  | 'send'
  | { kind: 'transaction'; key: number }
  | { kind: 'search'; q: string }
  | { kind: 'goal-detail'; goalId: string }
  | { kind: 'track-delivery'; cardId: string }
  | { kind: 'activate-card'; cardId: string }
  | { kind: 'replace-card'; cardId: string };

export default function BankistApp() {
  const [currentAccount, setCurrentAccount] = useState<Account | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [notification, setNotification] = useState('');
  const [timer, setTimer] = useState(300);
  const [view, setView] = useState<View>('dashboard');
  const [showSignup, setShowSignup] = useState(false);
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);

  // On first mount, ask the server if we have a live session cookie.
  // If yes, restore the user without re-logging in.
  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => setCurrentAccount(d.account ?? null))
      .catch(() => setCurrentAccount(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    setCards(currentAccount ? getCardsFor(currentAccount) : []);
  }, [currentAccount]);

  const handleLogout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setCurrentAccount(null);
    setTimer(300);
    setView('dashboard');
  }, []);

  // Bottom bar and More page destinations.
  const navTo = useCallback(
    (target: NavTarget) => {
      if (target === 'logout') return void handleLogout();
      if (target.startsWith('search:')) return setView({ kind: 'search', q: target.slice('search:'.length) });
      const views: Record<Exclude<NavTarget, 'logout' | `search:${string}`>, View> = {
        home: 'dashboard',
        cards: 'cards',
        transfer: 'transfer',
        analytics: 'analytics',
        transactions: 'transactions',
        loans: 'loan-center',
        goals: 'goals',
        investments: 'investments',
        rewards: 'rewards',
        support: 'support',
        more: 'more',
        security: 'settings',
        preferences: 'preferences',
        profile: 'settings-profile',
        'linked-accounts': 'settings-linked-accounts',
        'notification-settings': 'settings-notifications',
        limits: 'settings-limits',
        privacy: 'settings-privacy',
      };
      setView(views[target as keyof typeof views]);
    },
    [handleLogout],
  );

  // Logout Timer
  useEffect(() => {
    if (!currentAccount) return;

    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          handleLogout();
          setSessionExpired(true);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentAccount, handleLogout]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleLogin = (account: Account) => {
    setCurrentAccount(account);
    setTimer(300);
    setView('dashboard');
    setSessionExpired(false);
  };

  // Money leaves the account in this browser only for now (the database
  // version comes with the transfers API). The transfer and any fee become
  // transactions with labels, so they show the recipient's name.
  const handleSend = (t: SentTransfer) => {
    setCurrentAccount(prev => {
      if (!prev) return prev;
      const transactions = [...prev.transactions, -t.amount];
      const labels = { ...prev.labels };
      labels[transactions.length - 1] = {
        merchant: `Transfer to ${t.to.name}`,
        note: t.note || (t.to.bank ? `${t.to.bank} · ${t.to.accountNumber}` : `@${t.to.username}`),
        category: 'transfer',
        channel: 'transfer',
        status: 'completed',
        reference: t.reference,
        icon: 'call_made',
        date: new Date(),
      };
      if (t.fee > 0) {
        transactions.push(-t.fee);
        labels[transactions.length - 1] = {
          merchant: 'Transfer fee',
          note: `To ${t.to.bank}`,
          category: 'bills',
          channel: 'bill',
          status: 'completed',
          reference: t.reference,
          icon: 'receipt',
          date: new Date(),
        };
      }
      return { ...prev, transactions, labels, balance: prev.balance - t.amount - t.fee };
    });
    setTimer(300);
  };

  // TODO Phase 3: replace with POST /api/loans.
  const handleLoan = (data: { amount: number }) => {
    if (!currentAccount || data.amount <= 0) {
      showNotification('Invalid loan amount');
      return;
    }
    const interest = data.amount * (currentAccount.interestRate / 100);
    const total = data.amount + interest;
    setCurrentAccount(prev =>
      prev
        ? {
            ...prev,
            transactions: [...prev.transactions, total],
            balance: prev.balance + total,
            interest: prev.interest + interest,
          }
        : null
    );
    showNotification(`Loan approved! €${total.toFixed(2)} credited`);
    setTimer(300);
  };

  // TODO Phase 3: replace with DELETE /api/auth/account that re-verifies PIN server-side.
  const handleCloseAccount = (data: { username: string; pin: number }) => {
    if (!currentAccount) return;
    // Pin compare is stubbed to true because we no longer have the plaintext PIN
    // client-side. Phase 2b will add /api/auth/verify-pin.
    void data;
    showNotification('Account closure will be wired up in a later step.');
  };

  if (!authChecked) {
    // Initial /me round-trip in progress — avoid flashing the login screen
    // before we know whether the user is already signed in.
    return <div className="min-h-screen bg-background" />;
  }

  if (!currentAccount) {
    if (sessionExpired) {
      return (
        <SessionExpiredPage
          onLoginAgain={() => setSessionExpired(false)}
          onReturnHome={() => setSessionExpired(false)}
        />
      );
    }

    if (showForgotPin) {
      return (
        <>
          <ForgotPinPage
            accounts={[]}
            onClose={() => setShowForgotPin(false)}
            onResetPin={() => {
              // TODO Phase 2b: wire to POST /api/auth/reset-pin
            }}
            onNotification={showNotification}
          />
          <Notification message={notification} />
        </>
      );
    }

    if (showSignup) {
      return (
        <>
          <SignupPage
            existingUsernames={[]}
            onCancel={() => setShowSignup(false)}
            onGoToLogin={() => setShowSignup(false)}
            onCreateAccount={async account => {
              try {
                const res = await fetch('/api/auth/signup', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    username: account.username,
                    pin: account.pin,
                    fullName: account.owner,
                  }),
                });
                const data = await res.json();
                if (!res.ok) {
                  showNotification(data.error ?? 'Signup failed');
                  return;
                }
                setCurrentAccount(data.account);
                setShowSignup(false);
              } catch {
                showNotification('Network error — try again.');
              }
            }}
            onNotification={showNotification}
          />
          <Notification message={notification} />
        </>
      );
    }

    return (
      <>
        <LoginForm
          onLogin={handleLogin}
          onNotification={showNotification}
          onSignup={() => setShowSignup(true)}
          onForgotPin={() => setShowForgotPin(true)}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'transfer' || view === 'send') {
    return (
      <MoveMoneyPage
        key={view}
        currentAccount={currentAccount}
        timer={timer}
        onNavigate={navTo}
        onSend={handleSend}
        startAt={view === 'send' ? 'recipient' : 'hub'}
      />
    );
  }

  if (view === 'loan-center') {
    return (
      <>
        <LoanCenterPage
          currentAccount={currentAccount}
          onBack={() => setView('dashboard')}
          onApplyNewLoan={() => setView('loan-apply')}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'loan-apply') {
    return (
      <>
        <LoanApplyPage
          currentAccount={currentAccount}
          onBack={() => setView('loan-center')}
          onSubmit={handleLoan}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'more') {
    return <MorePage currentAccount={currentAccount} timer={timer} onNavigate={navTo} />;
  }

  if (view === 'settings' || view === 'preferences') {
    return (
      <SecuritySettingsPage
        key={view}
        currentAccount={currentAccount}
        focus={view === 'preferences' ? 'preferences' : undefined}
        onBack={() => setView('more')}
        onNavigate={navTo}
        onPinChanged={pin =>
          // Demo accounts check the passcode in the browser, so keep it in step.
          setCurrentAccount(prev => (prev && prev.pin ? { ...prev, pin: Number(pin) } : prev))
        }
        onCloseAccount={() => handleCloseAccount({ username: currentAccount.username, pin: 0 })}
      />
    );
  }

  if (view === 'settings-profile') {
    return (
      <>
        <ProfilePage
          currentAccount={currentAccount}
          onBack={() => setView('more')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'settings-passkeys') {
    return (
      <>
        <PasskeysPage
          currentAccount={currentAccount}
          onBack={() => setView('settings')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'settings-linked-accounts') {
    return (
      <>
        <LinkedAccountsPage
          currentAccount={currentAccount}
          onBack={() => setView('more')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'settings-notifications') {
    return (
      <>
        <NotificationsPage
          currentAccount={currentAccount}
          onBack={() => setView('more')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'settings-privacy') {
    return (
      <>
        <PrivacyPage
          currentAccount={currentAccount}
          onBack={() => setView('settings')}
          onCloseAccount={handleCloseAccount}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'settings-limits') {
    return (
      <>
        <LimitsPage
          currentAccount={currentAccount}
          cards={cards}
          onBack={() => setView('settings')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'investments') {
    return (
      <>
        <InvestmentsPage
          currentAccount={currentAccount}
          onBack={() => setView('dashboard')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'support') {
    return (
      <>
        <SupportPage
          currentAccount={currentAccount}
          timer={timer}
          onBack={() => setView('dashboard')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'rewards') {
    return (
      <>
        <RewardsPage
          currentAccount={currentAccount}
          onBack={() => setView('dashboard')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'analytics') {
    return (
      <>
        <InsightsPage
          currentAccount={currentAccount}
          timer={timer}
          onNavigate={navTo}
          onSeeTransactions={() => setView('transactions')}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'goals') {
    return (
      <>
        <GoalsListPage
          currentAccount={currentAccount}
          timer={timer}
          onBack={() => setView('dashboard')}
          onOpenGoal={goalId => setView({ kind: 'goal-detail', goalId })}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (view === 'transactions' || (typeof view === 'object' && (view.kind === 'transaction' || view.kind === 'search'))) {
    const opened = typeof view === 'object' && view.kind === 'transaction' ? view.key : undefined;
    const searched = typeof view === 'object' && view.kind === 'search' ? view.q : undefined;
    return (
      <TransactionsPage
        // A new key starts the page fresh, so a new search or link applies.
        key={opened !== undefined ? `t${opened}` : searched !== undefined ? `q${searched}` : 'list'}
        currentAccount={currentAccount}
        timer={timer}
        onNavigate={navTo}
        initialKey={opened}
        initialQuery={searched}
      />
    );
  }

  if (view === 'cards') {
    return (
      <>
        <CardsPage
          currentAccount={currentAccount}
          cards={cards}
          onUpdateCards={updater => setCards(prev => updater(prev))}
          onBack={() => setView('dashboard')}
          onNotification={showNotification}
          onTrackDelivery={cardId => setView({ kind: 'track-delivery', cardId })}
          onActivateCard={cardId => setView({ kind: 'activate-card', cardId })}
          onReplaceCard={cardId => setView({ kind: 'replace-card', cardId })}
          timer={timer}
          onNavigate={navTo}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (typeof view === 'object' && view.kind === 'track-delivery') {
    const card = cards.find(c => c.id === view.cardId);
    if (!card) {
      setView('cards');
      return null;
    }
    const initials = currentAccount.owner
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    return (
      <>
        <TrackCardDeliveryPage
          card={card}
          timer={timer}
          initials={initials}
          onBack={() => setView('cards')}
          onMarkDelivered={() => {
            setCards(prev =>
              prev.map(c =>
                c.id === card.id ? { ...c, status: 'needs-activation' } : c
              )
            );
            showNotification('Card delivered · ready to activate.');
            setView('cards');
          }}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (typeof view === 'object' && view.kind === 'replace-card') {
    const card = cards.find(c => c.id === view.cardId);
    if (!card) {
      setView('cards');
      return null;
    }
    return (
      <>
        <ReplaceCardPage
          card={card}
          onBack={() => setView('cards')}
          onCompleted={() => setView('cards')}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (typeof view === 'object' && view.kind === 'activate-card') {
    const card = cards.find(c => c.id === view.cardId);
    if (!card) {
      setView('cards');
      return null;
    }
    return (
      <>
        <CardActivatePage
          card={card}
          onBack={() => setView('cards')}
          onActivated={pin => {
            setCards(prev =>
              prev.map(c =>
                c.id === card.id
                  ? { ...c, status: 'active', cvv: c.cvv }
                  : c
              )
            );
            showNotification(`${card.brandName} activated · PIN set.`);
            void pin;
            setView('cards');
          }}
          onNotification={showNotification}
        />
        <Notification message={notification} />
      </>
    );
  }

  if (typeof view === 'object' && view.kind === 'goal-detail') {
    const goal = getGoalById(view.goalId);
    if (!goal) {
      setView('goals');
      return null;
    }
    return (
      <>
        <GoalDetailPage
          currentAccount={currentAccount}
          goal={goal}
          timer={timer}
          onBack={() => setView('dashboard')}
          onBackToList={() => setView('goals')}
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
        onNavigateToTransfer={() => setView('transfer')}
        onNavigateToSend={() => setView('send')}
        onNavigateToLoans={() => setView('loan-center')}
        onNavigateToSettings={() => setView('settings')}
        onNavigate={navTo}
        onNavigateToAnalytics={() => setView('analytics')}
        onNavigateToGoals={() => setView('goals')}
        onNavigateToCards={() => setView('cards')}
        onNavigateToSupport={() => setView('support')}
        onNavigateToRewards={() => setView('rewards')}
        onNavigateToInvestments={() => setView('investments')}
        onNavigateToTransactions={key =>
          setView(key === undefined ? 'transactions' : { kind: 'transaction', key })
        }
      />
      <Notification message={notification} />
    </>
  );
}
