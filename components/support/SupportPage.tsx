'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';
import { formatTimer } from '@/lib/format';

interface SupportPageProps {
  currentAccount: Account;
  timer: number;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

interface Category {
  key: string;
  icon: string;
  title: string;
  description: string;
}

interface Faq {
  id: string;
  question: string;
  answer: string;
}

interface Ticket {
  id: string;
  title: string;
  reference: string;
  openedAgo: string;
  status: 'in-review' | 'closed';
}

const categories: Category[] = [
  {
    key: 'security',
    icon: 'security',
    title: 'Account Security',
    description: 'Manage 2FA, password resets, and suspicious activity reporting.',
  },
  {
    key: 'payments',
    icon: 'swap_horiz',
    title: 'Payments & Transfers',
    description: 'Guides on SEPA, international wires, and recurring payments.',
  },
  {
    key: 'cards',
    icon: 'credit_card',
    title: 'Card Management',
    description: 'Freeze cards, request replacements, and update PINs.',
  },
  {
    key: 'loans',
    icon: 'account_balance_wallet',
    title: 'Loans & Credit',
    description: 'Check eligibility, interest rates, and repayment schedules.',
  },
];

const faqs: Faq[] = [
  {
    id: 'faq-1',
    question: 'How do I dispute a transaction?',
    answer:
      "To dispute a transaction, go to your Transaction History, select the specific charge, and click on \"Report a Problem.\" Our fraud and disputes team will review the claim within 5–7 business days. You'll receive a temporary credit during the investigation for eligible transactions.",
  },
  {
    id: 'faq-2',
    question: 'What are the daily withdrawal limits?',
    answer:
      'Standard daily ATM withdrawal is €1,000 and point-of-sale is €5,000. Premium tiers can request higher limits via Settings → Limits.',
  },
  {
    id: 'faq-3',
    question: 'How long do international transfers take?',
    answer:
      'SEPA transfers in the EU arrive within one business day. SWIFT transfers to non-SEPA countries typically complete within 1–3 business days depending on the recipient bank.',
  },
  {
    id: 'faq-4',
    question: 'Can I change my credit card billing date?',
    answer:
      'Yes. Go to Cards → select the card → Spending Limit → Edit billing cycle. You can shift the billing date once every 6 months.',
  },
];

const tickets: Ticket[] = [
  {
    id: 't-1',
    title: 'Card Delivery Delay',
    reference: '#TK-4421',
    openedAgo: '2 days ago',
    status: 'in-review',
  },
  {
    id: 't-2',
    title: 'Address Update',
    reference: '#TK-4398',
    openedAgo: '5 days ago',
    status: 'closed',
  },
];

export default function SupportPage({
  currentAccount,
  timer,
  onBack,
  onNotification,
}: SupportPageProps) {
  const [openFaq, setOpenFaq] = useState<string>('faq-1');
  const [query, setQuery] = useState('');
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const comingSoon = (label: string) => () => onNotification(`${label} · coming soon.`);

  const filteredFaqs = query.trim()
    ? faqs.filter(f =>
        (f.question + ' ' + f.answer).toLowerCase().includes(query.trim().toLowerCase())
      )
    : faqs;

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      {/* TopAppBar */}
      <header className="bg-white shadow-sm border-b border-slate-100 sticky top-0 z-50">
        <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="active:scale-95 duration-150 p-2 hover:bg-slate-50 transition-colors rounded-full"
              aria-label="Back"
            >
              <span className="material-symbols-outlined text-slate-900">arrow_back</span>
            </button>
            <h1 className="text-base font-semibold tracking-tight text-slate-900">
              Bankist Support
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end mr-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                Session secure
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <span className="text-xs font-mono font-medium text-on-surface-variant">
                  {formatTimer(timer)}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-secondary-container bg-primary-container text-white flex items-center justify-center font-semibold text-sm shadow-sm">
              {initials}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-margin pt-12">
        {/* Hero Search */}
        <section className="mb-12 text-center">
          <h2 className="font-h1 text-h1 text-primary mb-sm">
            How can we help you today?
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-xl max-w-2xl mx-auto">
            Search our knowledge base or browse categories below to find immediate answers.
          </p>
          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-outline text-2xl group-focus-within:text-secondary transition-colors">
                search
              </span>
            </div>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search for help articles..."
              className="w-full pl-14 pr-6 py-5 bg-white border-[1.5px] border-outline-variant rounded-xl font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-4 focus:ring-secondary-container/20 shadow-sm transition-all"
            />
          </div>
        </section>

        {/* Bento: Categories + Expert Help */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg mb-16">
          {/* Categories */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-lg">
            {categories.map(cat => (
              <button
                key={cat.key}
                type="button"
                onClick={comingSoon(cat.title)}
                className="text-left bg-white p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] hover:-translate-y-1 transition-all cursor-pointer group border border-transparent hover:border-secondary-container"
              >
                <div className="w-12 h-12 bg-secondary-container/30 rounded-full flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-secondary">{cat.icon}</span>
                </div>
                <h3 className="font-h3 text-h3 text-primary mb-xs">{cat.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {cat.description}
                </p>
              </button>
            ))}
          </div>

          {/* Right column */}
          <div className="lg:col-span-4 space-y-lg">
            {/* Need expert help */}
            <div className="bg-primary-container p-xl rounded-xl text-white shadow-[0_20px_48px_rgba(10,37,64,0.12)] relative overflow-hidden">
              <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-secondary-fixed opacity-10 rounded-full blur-3xl" />
              <div className="relative z-10">
                <h3 className="font-h3 text-h3 text-secondary-container mb-md">
                  Need expert help?
                </h3>
                <p className="font-body-sm text-body-sm opacity-80 mb-xl">
                  Our team is available 24/7 to assist with any urgent banking issues.
                </p>
                <button
                  type="button"
                  onClick={comingSoon('Live chat')}
                  className="w-full py-4 bg-secondary-container text-primary font-semibold rounded-lg flex items-center justify-center gap-2 mb-md active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined">chat</span>
                  Start live chat
                </button>
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={comingSoon('Call support')}
                    className="w-full flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors shrink-0">
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        call
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-xs opacity-60">Call us</p>
                      <p className="font-financial-data text-financial-data">
                        +1 (800) BANKIST
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={comingSoon('Email support')}
                    className="w-full flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors shrink-0">
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        mail
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-xs opacity-60">Send an email</p>
                      <p className="font-financial-data text-financial-data">
                        support@bankist.com
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Recent tickets */}
            <div className="bg-white p-xl rounded-xl shadow-[0_12px_24px_rgba(10,37,64,0.08)] border border-outline-variant/30">
              <div className="flex justify-between items-center mb-md">
                <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">
                  Recent tickets
                </h3>
                <button
                  onClick={comingSoon('All tickets')}
                  className="font-label-md text-label-md text-secondary hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="space-y-4">
                {tickets.map((t, i) => (
                  <div
                    key={t.id}
                    className={
                      'flex justify-between items-start ' +
                      (i > 0 ? 'pt-4 border-t border-outline-variant/10' : '')
                    }
                  >
                    <div>
                      <p className="font-body-sm text-body-sm font-semibold text-primary">
                        {t.title}
                      </p>
                      <p className="text-[12px] text-on-surface-variant">
                        {t.reference} · {t.openedAgo}
                      </p>
                    </div>
                    <span
                      className={
                        'px-2 py-1 rounded-full text-[10px] font-bold uppercase ' +
                        (t.status === 'in-review'
                          ? 'bg-secondary-container/20 text-on-secondary-container'
                          : 'bg-surface-container-high text-on-surface-variant')
                      }
                    >
                      {t.status === 'in-review' ? 'In review' : 'Closed'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <section className="max-w-4xl">
          <h2 className="font-h2 text-h2 text-primary mb-xl flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary">quiz</span>
            Frequently asked questions
          </h2>

          {filteredFaqs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 p-lg text-center text-on-surface-variant">
              No articles match &quot;{query}&quot;. Try another search or contact support.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFaqs.map(faq => {
                const open = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? '' : faq.id)}
                      aria-expanded={open}
                      className="w-full flex items-center justify-between p-lg text-left hover:bg-surface-container-low transition-colors"
                    >
                      <span className="font-body-md text-body-md font-semibold text-primary">
                        {faq.question}
                      </span>
                      <span
                        className={
                          'material-symbols-outlined ' + (open ? 'text-secondary' : 'text-outline')
                        }
                      >
                        {open ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                    {open && (
                      <div className="px-lg pb-lg">
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-xl text-center">
            <button
              type="button"
              onClick={comingSoon('Help center articles')}
              className="px-lg py-3 border-[1.5px] border-primary text-primary font-semibold rounded-lg hover:bg-primary/5 transition-colors active:scale-95"
            >
              Browse all 200+ articles
            </button>
          </div>
        </section>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 w-full z-50 bg-white/80 backdrop-blur-md border-t border-slate-100 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <div className="flex justify-around items-center w-full h-16 px-4">
          <button
            onClick={onBack}
            className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-colors active:scale-90 duration-200"
          >
            <span className="material-symbols-outlined">home</span>
            <span className="text-[11px] font-medium">Home</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-colors active:scale-90 duration-200">
            <span className="material-symbols-outlined">payments</span>
            <span className="text-[11px] font-medium">Payments</span>
          </button>
          <button className="flex flex-col items-center justify-center text-primary-container bg-emerald-50 rounded-xl px-3 py-1 transition-colors active:scale-90 duration-200">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              support_agent
            </span>
            <span className="text-[11px] font-medium">Support</span>
          </button>
          <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container transition-colors active:scale-90 duration-200">
            <span className="material-symbols-outlined">person</span>
            <span className="text-[11px] font-medium">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
