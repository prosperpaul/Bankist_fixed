'use client';

import type { Account } from '@/lib/types';

interface InvestmentsPageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

interface Holding {
  symbol: string;
  name: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  shares: string;
  balance: string;
  price: string;
  change: number;
  changeAmount: string;
}

const holdings: Holding[] = [
  {
    symbol: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    icon: 'account_balance',
    iconBg: 'bg-surface-container',
    iconColor: 'text-primary-container',
    shares: '124.50 SHARES',
    balance: '$62,250.00',
    price: '$500.00',
    change: 1.25,
    changeAmount: '+$778.12',
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    icon: 'apple',
    iconBg: 'bg-surface-container',
    iconColor: 'text-primary-container',
    shares: '85.00 SHARES',
    balance: '$16,320.00',
    price: '$192.00',
    change: -0.45,
    changeAmount: '-$73.44',
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: 'currency_bitcoin',
    iconBg: 'bg-tertiary-fixed',
    iconColor: 'text-on-tertiary-fixed',
    shares: '0.842 BTC',
    balance: '$54,730.00',
    price: '$65,000.00',
    change: 4.82,
    changeAmount: '+$2,512.40',
  },
];

const watchlist = [
  { symbol: 'TSLA', name: 'Tesla', icon: 'electric_car', price: '$248.10', change: -1.2 },
  { symbol: 'ETH', name: 'Ethereum', icon: 'token', price: '$3,420.50', change: 0.85 },
  { symbol: 'NVDA', name: 'NVIDIA', icon: 'corporate_fare', price: '$890.15', change: 2.41 },
];

const perfBars = [40, 35, 55, 45, 70, 85];
const perfLabels = ['MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT'];

export default function InvestmentsPage({
  currentAccount,
  onBack,
  onNotification,
}: InvestmentsPageProps) {
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  return (
    <div className="bg-surface-bright font-body-md text-on-surface min-h-screen pb-24">
      {/* TopAppBar */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-slate-200">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-md">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center font-semibold text-sm">
              {initials}
            </div>
            <h1 className="text-xl font-bold text-slate-900">Portfolio</h1>
          </div>
          <div className="flex items-center gap-md">
            <div className="hidden md:flex gap-lg mr-lg">
              <button
                onClick={onBack}
                className="text-slate-500 font-semibold tracking-tight cursor-pointer hover:bg-slate-50 transition-colors px-2 py-1 rounded"
              >
                Dashboard
              </button>
              <span className="text-slate-900 font-bold tracking-tight px-2 py-1 rounded border-b-2 border-secondary">
                Invest
              </span>
              <button className="text-slate-500 font-semibold tracking-tight cursor-pointer hover:bg-slate-50 transition-colors px-2 py-1 rounded">
                Payments
              </button>
            </div>
            <button
              onClick={comingSoon('Notifications')}
              className="text-slate-900 p-2 rounded-full hover:bg-slate-50 transition-colors active:scale-95"
              aria-label="Notifications"
            >
              <span className="material-symbols-outlined">notifications</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Coming Soon Hero */}
        <div className="relative overflow-hidden rounded-xl mb-xl bg-primary-container p-lg md:p-2xl flex flex-col md:flex-row items-center justify-between gap-xl">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-l from-secondary-fixed/30 via-secondary/20 to-transparent" />
            <div className="absolute top-10 right-10 w-64 h-64 bg-secondary-container opacity-30 blur-3xl rounded-full" />
            <div className="absolute bottom-10 right-24 w-40 h-40 bg-secondary-fixed opacity-20 blur-3xl rounded-full" />
          </div>

          <div className="relative z-10 max-w-xl text-center md:text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md mb-md uppercase tracking-widest">
              Coming Soon
            </span>
            <h2 className="text-white font-h1 text-h1 mb-md">
              Wealth management, redefined.
            </h2>
            <p className="text-on-primary-container font-body-lg text-body-lg mb-lg">
              A full institutional-grade trading suite is arriving next month. Secure your
              spot on the priority access list.
            </p>
            <div className="flex flex-col sm:flex-row gap-md justify-center md:justify-start">
              <button
                type="button"
                onClick={() => onNotification('Added to waitlist · we&apos;ll email you.')}
                className="bg-secondary-container text-on-secondary-container px-lg py-md rounded-xl font-h3 text-body-md hover:opacity-90 active:scale-95 transition-all shadow-lg"
              >
                Join the waitlist
              </button>
              <button
                type="button"
                onClick={comingSoon('Roadmap')}
                className="border border-outline-variant text-white px-lg py-md rounded-xl font-h3 text-body-md hover:bg-white/10 active:scale-95 transition-all"
              >
                View roadmap
              </button>
            </div>
          </div>

          <div className="relative z-10 w-full max-w-sm">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-lg rounded-2xl shadow-2xl">
              <div className="flex items-center justify-between mb-lg">
                <span className="text-white/60 font-label-md text-label-md uppercase tracking-widest">
                  Next alpha release
                </span>
                <span className="text-secondary-container font-label-md text-label-md">
                  Q2 2026
                </span>
              </div>
              <div className="space-y-md">
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-secondary-container w-3/4" />
                </div>
                <p className="text-white/80 font-body-sm text-body-sm">
                  85% of institutional features developed
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Left column */}
          <div className="md:col-span-8 space-y-gutter">
            {/* Portfolio summary */}
            <div className="bg-primary-container rounded-2xl p-xl text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-xl">
                <div>
                  <p className="text-on-primary-container font-label-md text-label-md mb-xs uppercase tracking-widest">
                    Total assets
                  </p>
                  <h3 className="text-white font-h1 text-h1 tracking-tighter">$142,580.42</h3>
                  <div className="flex items-center gap-xs mt-sm text-secondary-container">
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                      trending_up
                    </span>
                    <span className="font-financial-data text-financial-data">
                      +5.42% ($7,312.10)
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-on-primary-container font-label-md text-label-md mb-xs uppercase tracking-widest">
                    Buying power
                  </p>
                  <h3 className="text-white font-h2 text-h2 tracking-tight">$12,405.00</h3>
                  <p className="text-on-primary-container font-body-sm text-body-sm mt-sm">
                    Available for trading
                  </p>
                </div>
                <div className="flex items-end md:justify-end">
                  <button
                    type="button"
                    onClick={comingSoon('Deposit funds')}
                    className="bg-white text-primary-container px-lg py-sm rounded-lg font-h3 text-body-md hover:bg-slate-100 transition-colors w-full md:w-auto"
                  >
                    Deposit funds
                  </button>
                </div>
              </div>

              {/* Sparkline */}
              <div className="absolute bottom-0 left-0 w-full h-24 opacity-30 pointer-events-none">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 100">
                  <defs>
                    <linearGradient id="spark" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#55fcda', stopOpacity: 1 }} />
                      <stop offset="100%" style={{ stopColor: '#0a2540', stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,80 Q100,20 200,60 T400,40 T600,70 T800,30 T1000,50 L1000,100 L0,100 Z"
                    fill="url(#spark)"
                  />
                </svg>
              </div>
            </div>

            {/* Holdings */}
            <div className="bg-white rounded-2xl shadow-md p-lg border border-surface-container-highest">
              <div className="flex items-center justify-between mb-lg">
                <h3 className="font-h2 text-h2 text-primary-container">Your holdings</h3>
                <button
                  type="button"
                  onClick={comingSoon('All holdings')}
                  className="text-secondary font-label-md text-label-md flex items-center gap-xs uppercase tracking-widest"
                >
                  View all
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    chevron_right
                  </span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-on-surface-variant font-label-md text-label-md border-b border-surface-container uppercase">
                      <th className="pb-md">Asset</th>
                      <th className="pb-md">Balance</th>
                      <th className="pb-md">Price</th>
                      <th className="pb-md text-right">Change (24h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container">
                    {holdings.map(h => (
                      <tr
                        key={h.symbol}
                        className="group hover:bg-surface-container-low transition-colors"
                      >
                        <td className="py-lg">
                          <div className="flex items-center gap-md">
                            <div
                              className={
                                'w-10 h-10 rounded-full flex items-center justify-center shrink-0 ' +
                                h.iconBg
                              }
                            >
                              <span
                                className={'material-symbols-outlined ' + h.iconColor}
                              >
                                {h.icon}
                              </span>
                            </div>
                            <div>
                              <p className="font-h3 text-body-md text-primary-container">
                                {h.name}
                              </p>
                              <p className="font-body-sm text-body-sm text-on-surface-variant">
                                {h.symbol}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-lg">
                          <p className="font-financial-data text-financial-data text-primary-container">
                            {h.shares}
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {h.balance}
                          </p>
                        </td>
                        <td className="py-lg">
                          <p className="font-financial-data text-financial-data text-primary-container">
                            {h.price}
                          </p>
                        </td>
                        <td className="py-lg text-right">
                          <p
                            className={
                              'font-financial-data text-financial-data ' +
                              (h.change >= 0 ? 'text-secondary' : 'text-error')
                            }
                          >
                            {h.change >= 0 ? '+' : ''}
                            {h.change.toFixed(2)}%
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {h.changeAmount}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="md:col-span-4 space-y-gutter">
            {/* Performance */}
            <div className="bg-white rounded-2xl shadow-md p-lg border border-surface-container-highest">
              <div className="flex items-center justify-between mb-lg">
                <h3 className="font-h3 text-h3 text-primary-container">Performance</h3>
                <select className="bg-transparent border-none text-on-surface-variant font-label-md text-label-md focus:ring-0">
                  <option>Last 6 months</option>
                  <option>1 Year</option>
                  <option>All time</option>
                </select>
              </div>
              <div className="h-48 w-full flex items-end gap-1">
                {perfBars.map((h, i) => {
                  const last = i === perfBars.length - 1;
                  return (
                    <div
                      key={i}
                      className={
                        'w-full rounded-t-sm ' +
                        (last ? 'bg-secondary-container' : 'bg-surface-container-high')
                      }
                      style={{ height: `${h}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mt-md text-on-surface-variant font-label-md text-label-md uppercase">
                {perfLabels.map((l, i) => (
                  <span
                    key={l}
                    className={i === perfLabels.length - 1 ? 'text-secondary font-bold' : ''}
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {/* Watchlist */}
            <div className="bg-white rounded-2xl shadow-md p-lg border border-surface-container-highest relative">
              <div className="flex items-center justify-between mb-lg">
                <h3 className="font-h3 text-h3 text-primary-container">Watchlist</h3>
                <button
                  type="button"
                  onClick={comingSoon('Add to watchlist')}
                  className="material-symbols-outlined text-primary-container"
                  aria-label="Add"
                >
                  add_circle
                </button>
              </div>
              <div className="space-y-lg">
                {watchlist.map(w => (
                  <div key={w.symbol} className="flex items-center justify-between">
                    <div className="flex items-center gap-md">
                      <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center">
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                          {w.icon}
                        </span>
                      </div>
                      <div>
                        <p className="font-financial-data text-body-sm text-primary-container">
                          {w.name}
                        </p>
                        <p className="font-label-md text-[10px] text-on-surface-variant">
                          {w.symbol}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-financial-data text-body-sm text-primary-container">
                        {w.price}
                      </p>
                      <p
                        className={
                          'font-label-md text-[10px] ' +
                          (w.change >= 0 ? 'text-secondary' : 'text-error')
                        }
                      >
                        {w.change >= 0 ? '+' : ''}
                        {w.change.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Locked overlay */}
              <div className="absolute inset-0 bg-white/70 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-lg text-center z-20 mt-12">
                <span
                  className="material-symbols-outlined text-primary-container mb-sm"
                  style={{ fontSize: 32 }}
                >
                  lock
                </span>
                <p className="font-h3 text-body-md text-primary-container mb-xs">
                  Live market data
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Unlock real-time streaming with Bankist Pro
                </p>
                <button
                  type="button"
                  onClick={comingSoon('Bankist Pro')}
                  className="mt-md text-secondary font-label-md text-label-md border-b border-secondary uppercase tracking-widest"
                >
                  Learn more
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center h-20 px-4 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] z-50">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90"
        >
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[11px] font-medium mt-1">Dashboard</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container font-semibold active:scale-90">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            account_balance_wallet
          </span>
          <span className="text-[11px] font-medium mt-1">Invest</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90">
          <span className="material-symbols-outlined">swap_horiz</span>
          <span className="text-[11px] font-medium mt-1">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[11px] font-medium mt-1">Account</span>
        </button>
      </nav>
    </div>
  );
}
