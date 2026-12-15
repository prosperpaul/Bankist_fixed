'use client';

import { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  Download,
  EyeOff,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  Gauge,
  Gift,
  Landmark,
  Lock,
  LogOut,
  MessageCircle,
  MonitorSmartphone,
  PiggyBank,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import type { Account } from '@/lib/types';
import { contacts } from '@/lib/data';
import type { NavTarget } from '@/components/layout/AppNav';
import { ChangePinSheet, CurrencySheet, DevicesSheet, TwoFactorSheet, twoFactorLabel } from '@/components/security/SecuritySheets';
import { useSecurityPrefs } from '@/components/security/useSecurityPrefs';
import { REFERRAL_BONUS, ReferSheet, StatementsSheet, downloadLetter, downloadStatement } from './MoreSheets';

const STROKE = 1.75;
type SheetName = 'statements' | 'refer' | '2fa' | 'pin' | 'devices' | 'currency';

/** More & settings on wide screens: settings on the left, documents and help on the right. */
export default function MoreDesktop({
  currentAccount,
  timer,
  onNavigate,
  onPinChanged,
  show,
}: {
  currentAccount: Account;
  timer: number;
  onNavigate: (target: NavTarget) => void;
  onPinChanged?: (pin: string) => void;
  show: (message: string) => void;
}) {
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const prefs = useSecurityPrefs(currentAccount.username, show);
  const initials = currentAccount.owner
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const saved = contacts.filter(c => c.username !== currentAccount.username).length;
  const mins = Math.floor(timer / 60);
  const secs = String(timer % 60).padStart(2, '0');

  return (
    <main className="mx-auto max-w-[76rem] px-8 pb-12 pt-8">
      <h1 className="font-heading text-headline-lg text-ink">More & settings</h1>
      <p className="mt-1 text-body-lg text-ink-muted">Your profile, security, preferences and documents.</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_24rem] items-start gap-6">
        <div className="space-y-6">
          {/* Profile */}
          <section className="tw-enter flex items-center gap-5 rounded-2xl border border-line bg-card p-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-petrol font-heading text-headline-sm text-white">
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-heading text-headline-sm text-ink">{currentAccount.owner}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-0.5 text-label-sm text-on-secondary-fixed-variant">
                  <BadgeCheck size={14} strokeWidth={STROKE} />
                  Tier 3 · Verified
                </span>
              </span>
              <span className="mt-0.5 block text-body-md text-ink-muted">@{currentAccount.username}</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[44px] shrink-0 rounded-full border border-petrol px-5 text-label-lg text-petrol outline-none transition hover:bg-secondary-container/40 focus-visible:ring-2 focus-visible:ring-teal"
            >
              Edit profile
            </button>
          </section>

          <Card title="Security & access" icon={prefs.biometric && (prefs.twoFactor.sms || prefs.twoFactor.app) ? ShieldCheck : ShieldAlert} delay={60}>
            <Toggle icon={Fingerprint} label="Biometric login" hint="Face ID or fingerprint on this device" checked={prefs.biometric} onChange={prefs.setBiometric} />
            <Action icon={Smartphone} label="Two-factor authentication" hint={twoFactorLabel(prefs.twoFactor)} action="Configure" onClick={() => setSheet('2fa')} />
            <Action icon={Lock} label="Transaction PIN" hint="Needed for transfers and card controls" action="Change PIN" onClick={() => setSheet('pin')} />
            <Action
              icon={MonitorSmartphone}
              label="Active sessions"
              hint={`${prefs.devices.length} ${prefs.devices.length === 1 ? 'device' : 'devices'}`}
              action="Manage"
              onClick={() => setSheet('devices')}
            />
            <Action icon={Gauge} label="Transaction limits" hint="Daily and per-transfer limits" action="View" onClick={() => onNavigate('limits')} />
          </Card>

          <Card title="Preferences" icon={SlidersHorizontal} delay={120}>
            <Toggle icon={Bell} label="Push notifications" hint="Money in and out, security alerts" checked={prefs.push} onChange={prefs.togglePush} />
            <Toggle icon={EyeOff} label="Hide balances on launch" hint="Tap the eye on Home to show them" checked={prefs.hidden} onChange={prefs.setHidden} />
            <Action icon={RefreshCw} label="Primary currency" hint="Used for balances and totals" action="NGN ₦" pill onClick={() => setSheet('currency')} />
            <Action icon={Bell} label="Notification settings" hint="Choose what we tell you about" action="Open" onClick={() => onNavigate('notification-settings')} />
          </Card>
        </div>

        <aside className="space-y-6">
          <Card title="Statements & documents" icon={FileText} delay={60}>
            <Download1 icon={FileSpreadsheet} label="This month’s statement (CSV)" onClick={() => show(downloadStatement(currentAccount, 'this-month'))} />
            <Download1 icon={FileSpreadsheet} label="Last month’s statement (CSV)" onClick={() => show(downloadStatement(currentAccount, 'last-month'))} />
            <Download1 icon={FileCheck2} label="Account confirmation letter" onClick={() => show(downloadLetter(currentAccount))} />
            <li>
              <button type="button" onClick={() => setSheet('statements')} className="min-h-[44px] pt-2 text-label-lg text-teal outline-none hover:underline focus-visible:underline">
                More periods
              </button>
            </li>
          </Card>

          <Card title="Linked accounts & recipients" icon={Landmark} delay={120}>
            <Action icon={Landmark} label="External bank accounts" hint="Move money in from other banks" action="Manage" onClick={() => onNavigate('linked-accounts')} />
            <Action icon={Users} label="Saved recipients" hint={`${saved} people`} action="Send" onClick={() => onNavigate('transfer')} />
          </Card>

          <Card title="Products" icon={Wallet} delay={180}>
            <Link icon={Wallet} label="Loans" onClick={() => onNavigate('loans')} />
            <Link icon={PiggyBank} label="Savings goals" onClick={() => onNavigate('goals')} />
            <Link icon={TrendingUp} label="Investments" onClick={() => onNavigate('investments')} />
            <Link icon={Sparkles} label="Rewards" onClick={() => onNavigate('rewards')} />
            <Link icon={Gift} label={`Refer a friend · earn ₦${REFERRAL_BONUS.toLocaleString('en-NG')}`} onClick={() => setSheet('refer')} />
          </Card>

          <Card title="Help & legal" icon={MessageCircle} delay={240}>
            <Link icon={MessageCircle} label="Help & live chat" onClick={() => onNavigate('support')} />
            <Link icon={ShieldAlert} label="Report a lost card or fraud" danger onClick={() => onNavigate('cards')} />
            <Link icon={Lock} label="Privacy & data" onClick={() => onNavigate('privacy')} />
            <li className="pt-4">
              <button
                type="button"
                onClick={() => onNavigate('logout')}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-line text-label-lg text-danger outline-none transition hover:border-danger/40 hover:bg-danger/5 focus-visible:ring-2 focus-visible:ring-danger"
              >
                <LogOut size={18} strokeWidth={STROKE} />
                Log out
              </button>
              <p className="mt-2 text-center text-body-sm text-ink-muted">
                Signed out automatically in{' '}
                <span className="tabular-nums text-ink">
                  {mins}:{secs}
                </span>
              </p>
            </li>
          </Card>
        </aside>
      </div>

      {sheet === 'statements' && (
        <StatementsSheet
          account={currentAccount}
          onClose={() => setSheet(null)}
          onDone={message => {
            setSheet(null);
            show(message);
          }}
        />
      )}
      {sheet === 'refer' && <ReferSheet account={currentAccount} onClose={() => setSheet(null)} onToast={show} />}
      {sheet === '2fa' && (
        <TwoFactorSheet
          current={prefs.twoFactor}
          onClose={() => setSheet(null)}
          onSave={next => {
            prefs.saveTwoFactor(next);
            setSheet(null);
          }}
        />
      )}
      {sheet === 'pin' && <ChangePinSheet account={currentAccount} onClose={() => setSheet(null)} onChanged={pin => onPinChanged?.(pin)} />}
      {sheet === 'devices' && <DevicesSheet devices={prefs.devices} onClose={() => setSheet(null)} onSignOut={prefs.signOutDevice} />}
      {sheet === 'currency' && <CurrencySheet onClose={() => setSheet(null)} />}
    </main>
  );
}

function Card({ title, icon: Icon, delay, children }: { title: string; icon: LucideIcon; delay: number; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="tw-enter rounded-2xl border border-line bg-card p-6" style={{ animationDelay: `${delay}ms` }}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-heading text-headline-sm text-ink">{title}</h2>
        <Icon size={20} strokeWidth={STROKE} className="text-ink-muted" />
      </div>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

function IconDot({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container text-teal">
      <Icon size={20} strokeWidth={STROKE} />
    </span>
  );
}

function Text({ label, hint }: { label: string; hint?: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-label-lg text-ink">{label}</span>
      {hint && <span className="block text-body-sm text-ink-muted">{hint}</span>}
    </span>
  );
}

/** A setting with a text button on the right ("Configure", "Change PIN"). */
function Action({
  icon,
  label,
  hint,
  action,
  pill = false,
  onClick,
}: {
  icon?: LucideIcon;
  label: string;
  hint?: string;
  action: string;
  pill?: boolean;
  onClick: () => void;
}) {
  return (
    <li className="flex min-h-[68px] items-center gap-4 py-3">
      {icon && <IconDot icon={icon} />}
      <Text label={label} hint={hint} />
      <button
        type="button"
        onClick={onClick}
        aria-label={`${action}: ${label}`}
        className={`flex min-h-[44px] shrink-0 items-center gap-1 rounded-full px-3 text-label-lg outline-none transition focus-visible:ring-2 focus-visible:ring-teal ${
          pill ? 'bg-surface-container text-ink hover:bg-surface-container-high' : 'text-teal hover:bg-secondary-container/40'
        }`}
      >
        {action}
        {!pill && <ChevronRight size={16} strokeWidth={STROKE} />}
      </button>
    </li>
  );
}

/** A setting with an on/off switch. */
function Toggle({ icon, label, hint, checked, onChange }: { icon: LucideIcon; label: string; hint: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex min-h-[68px] w-full items-center gap-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal"
      >
        <IconDot icon={icon} />
        <Text label={label} hint={hint} />
        <span aria-hidden className={`relative h-8 w-[52px] shrink-0 rounded-full border-2 transition-colors duration-200 ${checked ? 'border-teal bg-teal' : 'border-line bg-surface-container-high'}`}>
          <span
            className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
          />
        </span>
      </button>
    </li>
  );
}

/** A whole-row link with a chevron. */
function Link({ icon: Icon, label, danger = false, onClick }: { icon: LucideIcon; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-[52px] w-full items-center gap-3 rounded-lg text-left outline-none transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-teal"
      >
        <Icon size={20} strokeWidth={STROKE} className={`shrink-0 ${danger ? 'text-danger' : 'text-teal'}`} />
        <span className="flex-1 text-body-lg text-ink">{label}</span>
        <ChevronRight size={18} strokeWidth={STROKE} className="text-ink-muted" />
      </button>
    </li>
  );
}

/** A document that downloads straight away. */
function Download1({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-[52px] w-full items-center gap-3 rounded-lg text-left outline-none transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-teal"
      >
        <Icon size={20} strokeWidth={STROKE} className="shrink-0 text-teal" />
        <span className="flex-1 text-body-lg text-ink">{label}</span>
        <Download size={18} strokeWidth={STROKE} className="text-ink-muted" />
      </button>
    </li>
  );
}
