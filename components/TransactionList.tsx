// components/TransactionList.tsx
'use client';

import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface TransactionListProps {
  transactions: number[];
}

export default function TransactionList({ transactions }: TransactionListProps) {
  const [sortedAsc, setSortedAsc] = useState(false);

  const getDisplayTransactions = () => {
    const txs = [...transactions];
    return sortedAsc ? txs.sort((a, b) => a - b) : txs;
  };

  return (
    <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Transactions</h2>
        <button
          onClick={() => setSortedAsc(!sortedAsc)}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition"
        >
          {sortedAsc ? '↑' : '↓'} SORT
        </button>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {getDisplayTransactions().map((transaction, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  transaction > 0
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {transaction > 0 ? (
                  <ArrowDownRight className="w-6 h-6" />
                ) : (
                  <ArrowUpRight className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-800">
                  {transaction > 0 ? 'Deposit' : 'Withdrawal'}
                </p>
                <p className="text-sm text-gray-500">Transaction #{i + 1}</p>
              </div>
            </div>
            <p
              className={`text-xl font-bold ${
                transaction > 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {transaction > 0 ? '+' : ''}€{Math.abs(transaction).toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}