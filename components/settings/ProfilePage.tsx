'use client';

import { useState } from 'react';
import type { Account } from '@/lib/types';

interface ProfilePageProps {
  currentAccount: Account;
  onBack: () => void;
  onNotification: (msg: string) => void;
}

const inputClass =
  'w-full h-12 px-4 rounded-xl border-[1.5px] border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-secondary-container/50 bg-white transition-all outline-none';

export default function ProfilePage({
  currentAccount,
  onBack,
  onNotification,
}: ProfilePageProps) {
  const firstNameDefault = currentAccount.owner.split(' ')[0] ?? '';
  const lastNameDefault = currentAccount.owner.split(' ').slice(1).join(' ') ?? '';

  const [firstName, setFirstName] = useState(firstNameDefault);
  const [lastName, setLastName] = useState(lastNameDefault);
  const [dob, setDob] = useState('1990-07-24');
  const [email, setEmail] = useState(`${currentAccount.username}@bankist.com`);
  const [phone, setPhone] = useState('+1 (555) 012-3456');
  const [street, setStreet] = useState('742 Evergreen Terrace');
  const [city, setCity] = useState('Springfield');
  const [postal, setPostal] = useState('62704');
  const [country, setCountry] = useState('United States');
  const [employment, setEmployment] = useState('Full-time Employed');
  const [employer, setEmployer] = useState('Global Tech Solutions Inc.');

  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onNotification('Profile saved.');
  };

  return (
    <div className="bg-background text-on-surface min-h-screen pb-28 antialiased">
      {/* TopAppBar */}
      <header className="bg-white shadow-sm border-b border-slate-200 fixed top-0 left-0 w-full z-60 flex justify-between items-center px-4 h-16">
        <div className="flex items-center gap-4 w-full max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="active:scale-95 transition-transform duration-150 hover:bg-slate-50 p-2 rounded-full"
            aria-label="Back"
          >
            <span className="material-symbols-outlined text-slate-900">arrow_back</span>
          </button>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">
            Profile Settings
          </h1>
          <button
            onClick={() => onNotification('Help · coming soon.')}
            className="ml-auto active:scale-95 transition-transform duration-150 hover:bg-slate-50 p-2 rounded-full"
            aria-label="Help"
          >
            <span className="material-symbols-outlined text-slate-900">help_outline</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto pt-24 pb-32 px-4 md:px-margin">
        {/* Profile header */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-primary-container text-white flex items-center justify-center text-4xl font-bold">
              {initials}
            </div>
            <button
              type="button"
              onClick={() => onNotification('Upload photo · coming soon.')}
              className="absolute bottom-0 right-0 bg-primary-container text-white p-2 rounded-full border-2 border-white shadow-md active:scale-90 transition-transform"
              aria-label="Edit photo"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
            </button>
          </div>
          <div className="mt-4 text-center">
            <h2 className="font-h2 text-h2 text-on-surface">{currentAccount.owner}</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Member since 2024
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Personal Information */}
          <section className="md:col-span-12 lg:col-span-6 bg-white rounded-xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-secondary-container">
                  person
                </span>
              </div>
              <h3 className="font-h3 text-h3 text-primary-container">Personal information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="firstName"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="lastName"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Last name
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-xs md:col-span-2">
                <label
                  htmlFor="dob"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Date of birth
                </label>
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={e => setDob(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Contact Details */}
          <section className="md:col-span-12 lg:col-span-6 bg-white rounded-xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-secondary-container">
                  contact_page
                </span>
              </div>
              <h3 className="font-h3 text-h3 text-primary-container">Contact details</h3>
            </div>
            <div className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="email"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Email address
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={inputClass + ' pr-28'}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-secondary-container px-2 py-1 rounded-full pointer-events-none">
                    <span
                      className="material-symbols-outlined text-on-secondary-container"
                      style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}
                    >
                      verified
                    </span>
                    <span className="text-[10px] font-bold text-on-secondary-container tracking-wider">
                      VERIFIED
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="phone"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Phone number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Residential Address */}
          <section className="md:col-span-12 bg-white rounded-xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-secondary-container">
                  location_on
                </span>
              </div>
              <h3 className="font-h3 text-h3 text-primary-container">Residential address</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
              <div className="flex flex-col gap-xs md:col-span-3">
                <label
                  htmlFor="street"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Street address
                </label>
                <input
                  id="street"
                  type="text"
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="city"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="postal"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Postal code
                </label>
                <input
                  id="postal"
                  type="text"
                  value={postal}
                  onChange={e => setPostal(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="country"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Country
                </label>
                <select
                  id="country"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className={inputClass}
                >
                  <option>United States</option>
                  <option>Canada</option>
                  <option>United Kingdom</option>
                  <option>Germany</option>
                  <option>France</option>
                </select>
              </div>
            </div>
          </section>

          {/* Employment Info */}
          <section className="md:col-span-12 bg-white rounded-xl p-6 shadow-[0_12px_24px_rgba(10,37,64,0.08)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-secondary-container">work</span>
              </div>
              <h3 className="font-h3 text-h3 text-primary-container">Employment info</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="employment"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Employment status
                </label>
                <select
                  id="employment"
                  value={employment}
                  onChange={e => setEmployment(e.target.value)}
                  className={inputClass}
                >
                  <option>Full-time Employed</option>
                  <option>Part-time Employed</option>
                  <option>Self-employed</option>
                  <option>Unemployed</option>
                  <option>Student</option>
                </select>
              </div>
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="employer"
                  className="font-label-md text-label-md text-on-surface-variant px-1 uppercase"
                >
                  Employer
                </label>
                <input
                  id="employer"
                  type="text"
                  value={employer}
                  onChange={e => setEmployer(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="md:col-span-12 mt-12 flex justify-center">
            <button
              type="submit"
              className="bg-primary-container text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg hover:brightness-110 active:scale-95 transition-all w-full md:w-auto"
            >
              Save changes
            </button>
          </div>
        </form>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center bg-white px-2 h-16 border-t border-slate-200 shadow-[0_-4px_12px_rgba(10,37,64,0.05)] md:hidden">
        <button
          onClick={onBack}
          className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-200"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-200">
          <span className="material-symbols-outlined">payments</span>
          <span className="text-[11px] font-medium">Payments</span>
        </button>
        <button className="flex flex-col items-center justify-center text-slate-400 hover:text-primary-container active:scale-90 transition-transform duration-200">
          <span className="material-symbols-outlined">credit_card</span>
          <span className="text-[11px] font-medium">Cards</span>
        </button>
        <button className="flex flex-col items-center justify-center text-primary-container font-bold active:scale-90 transition-transform duration-200">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            person
          </span>
          <span className="text-[11px] font-medium">Profile</span>
        </button>
      </nav>
    </div>
  );
}
