// components/Dashboard.tsx
'use client';

import { Clock, LogOut, TrendingUp, ArrowDownRight, ArrowUpRight, DollarSign } from 'lucide-react';
import { Account } from '@/lib/types';
import TransactionList from './TransactionList';
import OperationCard from './OperationCard';

interface DashboardProps {
  currentAccount: Account;
  timer: number;
  onLogout: () => void;
  onTransfer: (data: { to: string; amount: number }) => void;
  onLoan: (data: { amount: number }) => void;
  onCloseAccount: (data: { username: string; pin: number }) => void;
}

export default function Dashboard({
  currentAccount,
  timer,
  onLogout,
  onTransfer,
  onLoan,
  onCloseAccount,
}: DashboardProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const calculateSummary = () => {
    const income = currentAccount.transactions
      .filter(t => t > 0)
      .reduce((a, b) => a + b, 0);

    const outcome = Math.abs(
      currentAccount.transactions
        .filter(t => t < 0)
        .reduce((a, b) => a + b, 0)
    );

    return { income, outcome, interest: currentAccount.interest };
  };

  const summary = calculateSummary();
  const currentDate = new Date().toLocaleDateString('en-GB');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome back, {currentAccount.owner.split(' ')[0]}!
            </h1>
            <p className="text-gray-600 mt-1">Here's your financial overview</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl px-4 py-2 rounded-xl border border-white/20">
              <Clock className="w-5 h-5 text-gray-600" />
              <span className="font-mono font-semibold text-gray-800">{formatTime(timer)}</span>
            </div>
            <button
              onClick={onLogout}
              className="bg-white/70 backdrop-blur-xl px-4 py-2 rounded-xl border border-white/20 hover:bg-red-50 transition flex items-center gap-2 text-gray-700 hover:text-red-600"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Balance Card */}
          <div className="lg:col-span-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl p-8 text-white shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-blue-100 mb-2">Current Balance</p>
                <p className="text-5xl font-bold mb-4">€{currentAccount.balance.toFixed(2)}</p>
                <p className="text-blue-100">As of {currentDate}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-gray-600 font-medium">Income</span>
            </div>
            <p className="text-3xl font-bold text-green-600">€{summary.income.toFixed(2)}</p>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-red-600" />
              </div>
              <span className="text-gray-600 font-medium">Outcome</span>
            </div>
            <p className="text-3xl font-bold text-red-600">€{summary.outcome.toFixed(2)}</p>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-gray-600 font-medium">Interest</span>
            </div>
            <p className="text-3xl font-bold text-blue-600">€{summary.interest.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions */}
          <TransactionList transactions={currentAccount.transactions} />

          {/* Operations */}
          <div className="space-y-6">
            <OperationCard title="Transfer Money" type="transfer" onSubmit={onTransfer} />
            <OperationCard title="Request Loan" type="loan" onSubmit={onLoan} />
            <OperationCard title="Close Account" type="close" onSubmit={onCloseAccount} />
          </div>
        </div>
      </div>
    </div>
  );
}