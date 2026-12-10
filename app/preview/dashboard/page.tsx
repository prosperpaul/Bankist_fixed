'use client';

import Dashboard from '@/components/Dashboard';
import type { Account } from '@/lib/types';

const mockAccount: Account = {
  owner: 'Jonathan Anderson',
  username: 'jonathan10',
  pin: 0,
  transactions: [1500, -250, 800, -120, 3200, -85, -45, 1000, -200],
  interestRate: 1.2,
  balance: 5800,
  interest: 30,
};

export default function PreviewDashboard() {
  return (
    <Dashboard
      currentAccount={mockAccount}
      timer={285}
      onLogout={() => {}}
      onNavigateToTransfer={() => {}}
      onNavigateToLoans={() => {}}
      onNavigateToSettings={() => {}}
      onNavigateToAnalytics={() => {}}
      onNavigateToGoals={() => {}}
      onNavigateToCards={() => {}}
      onNavigateToSupport={() => {}}
      onNavigateToRewards={() => {}}
      onNavigateToInvestments={() => {}}
    />
  );
}
