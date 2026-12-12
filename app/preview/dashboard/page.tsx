'use client';

import Dashboard from '@/components/Dashboard';
import type { Account } from '@/lib/types';

const mockAccount: Account = {
  owner: 'Jonathan Anderson',
  username: 'jonathan10',
  pin: 0,
  transactions: [150000, -25000, 80000, -12000, 320000, -8500, -4500, 100000, -20000],
  interestRate: 1.2,
  balance: 580000,
  interest: 3000,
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
