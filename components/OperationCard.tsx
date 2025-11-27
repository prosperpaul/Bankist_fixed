// components/OperationCard.tsx
'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface OperationCardProps {
  title: string;
  type: 'transfer' | 'loan' | 'close';
  onSubmit: (data: any) => void;
}

export default function OperationCard({ title, type, onSubmit }: OperationCardProps) {
  const [transferTo, setTransferTo] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [closeUsername, setCloseUsername] = useState('');
  const [closePin, setClosePin] = useState('');

  const handleSubmit = () => {
    if (type === 'transfer') {
      onSubmit({ to: transferTo, amount: Number(transferAmount) });
      setTransferTo('');
      setTransferAmount('');
    } else if (type === 'loan') {
      onSubmit({ amount: Number(loanAmount) });
      setLoanAmount('');
    } else if (type === 'close') {
      onSubmit({ username: closeUsername, pin: Number(closePin) });
      setCloseUsername('');
      setClosePin('');
    }
  };

  const getGradient = () => {
    switch (type) {
      case 'transfer':
        return 'from-orange-400 to-pink-500';
      case 'loan':
        return 'from-green-400 to-teal-500';
      case 'close':
        return 'from-red-400 to-rose-500';
    }
  };

  return (
    <div className={`bg-gradient-to-br ${getGradient()} rounded-3xl p-6 text-white shadow-lg`}>
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="space-y-3">
        {type === 'transfer' && (
          <>
            <input
              type="text"
              placeholder="Transfer to"
              value={transferTo}
              onChange={e => setTransferTo(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <input
              type="number"
              placeholder="Amount"
              value={transferAmount}
              onChange={e => setTransferAmount(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </>
        )}

        {type === 'loan' && (
          <input
            type="number"
            placeholder="Amount"
            value={loanAmount}
            onChange={e => setLoanAmount(e.target.value)}
            className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
          />
        )}

        {type === 'close' && (
          <>
            <input
              type="text"
              placeholder="Confirm username"
              value={closeUsername}
              onChange={e => setCloseUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <input
              type="password"
              placeholder="Confirm PIN"
              value={closePin}
              onChange={e => setClosePin(e.target.value)}
              maxLength={6}
              className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </>
        )}

        <button
          onClick={handleSubmit}
          className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 py-2 rounded-xl font-medium transition flex items-center justify-center gap-2"
        >
          {type === 'transfer' ? 'Transfer' : type === 'loan' ? 'Request' : 'Close'}{' '}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}