// components/LoginForm.tsx
'use client';

import { useState } from 'react';
import { ArrowRight, DollarSign, X } from 'lucide-react';
import { Account } from '@/lib/types';

interface LoginFormProps {
  accounts: Account[];
  onLogin: (account: Account) => void;
  onNotification: (message: string) => void;
}

export default function LoginForm({ accounts, onLogin, onNotification }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [showDemoAccounts, setShowDemoAccounts] = useState(true);

  const handleLogin = () => {
    const account = accounts.find(
      acc => acc.username === username && acc.pin === Number(pin)
    );

    if (account) {
      onLogin(account);
      onNotification(`Welcome back, ${account.owner.split(' ')[0]}!`);
      setUsername('');
      setPin('');
    } else {
      onNotification('Invalid username or PIN');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Bankist</h1>
            <p className="text-gray-600">Modern banking made simple</p>
          </div>
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
            <DollarSign className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Log in to get started
            </h2>
            
            <div className="space-y-4 mb-6">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleLogin()}
                className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <input
                type="password"
                placeholder="PIN"
                value={pin}
                onChange={e => setPin(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleLogin()}
                maxLength={4}
                className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            <button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition transform hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              Login <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Demo Accounts */}
          {showDemoAccounts && (
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Demo Accounts
                </h3>
                <button
                  onClick={() => setShowDemoAccounts(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {accounts.map(acc => (
                  <div
                    key={acc.username}
                    className="bg-white/50 rounded-lg p-3 backdrop-blur-sm"
                  >
                    <div className="font-medium text-gray-700">{acc.owner}</div>
                    <div className="text-gray-600 mt-1">
                      Username: <span className="font-mono font-semibold text-blue-600">{acc.username}</span>
                    </div>
                    <div className="text-gray-600">
                      PIN: <span className="font-mono font-semibold text-purple-600">{acc.pin}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}