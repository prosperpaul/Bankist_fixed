# Bankist — Build Prompts

Prompts for taking Bankist from the current UI demo to a full, working bank app.
Run them **in order**. Each one assumes the ones before it are done.

How to use:
1. Paste **Prompt 0** at the start of every new session.
2. Then paste **one** section prompt. Finish it, test it, commit, then move on.
3. Don't paste several sections at once. Smaller steps give better results and are easier to review.

---

## Where the project stands (December 2026)

| Area | Status |
|---|---|
| Stack | Next.js 16 (App Router), React 19, Tailwind v4, lucide-react, Prisma 6 + Postgres, bcryptjs |
| Design tokens | Material You colour tokens in `app/globals.css` (navy primary `#0a2540`, mint secondary `#55fcda`) |
| Routing | **One page.** `app/page.tsx` switches screens with a `view` state. No real URLs, no back button, no deep links |
| Backend (real) | `/api/auth/login`, `/logout`, `/me`, `/signup`; session cookie in a `Session` table |
| Database models | `User`, `Session`, `Account`, `Transaction` only |
| Backend (fake) | Cards, loans, goals, bills, budgets, analytics, investments, rewards, linked accounts: all mock data in `lib/data.ts` |
| Transfers | Four-step UI with PIN pad, but **nothing is saved** to the database |
| Motion | Tailwind `transition-*` classes here and there, one `@keyframes`. No page transitions, no motion system |
| Screens built | Login, Signup (6 steps), Forgot PIN, Session expired, Dashboard, Transfer, Loans (centre + apply), Cards (list, details, activate, replace, track delivery), Goals (list + detail), Analytics, Investments, Rewards, Support, Settings (profile, security, passkeys, notifications, privacy, limits, linked accounts, close account), 404, Maintenance |

So the screens largely exist. The work ahead is: **real URLs, a motion system, a real backend for every feature, and polish.**

---

## Prompt 0 — Project context (paste first, every session)

```
You are working on Bankist, a portfolio banking web app.

Stack: Next.js 16 App Router, React 19, TypeScript, Tailwind v4 (design tokens in
app/globals.css as Material You colours), lucide-react icons, Prisma 6 with
PostgreSQL, bcryptjs for PIN hashing. Package manager: pnpm.

Rules:
- Money is never a float. Store it as Prisma Decimal(14,2); do maths on it on the
  server; send it to the client as a string and format it with lib/format.ts.
- Every money movement is a row in Transaction. A balance changes only inside a
  prisma.$transaction that also writes the matching Transaction rows.
- Every API route checks the session (lib/auth.ts) and only ever reads or writes
  the logged-in user's own data. Validate every request body with zod.
- Reuse the existing tokens and components. Do not introduce a second colour
  palette or a second icon set.
- Every interactive element has hover, focus-visible, active and disabled states.
- Every animation respects prefers-reduced-motion.
- Every data screen has a loading skeleton, an empty state and an error state.

How to work with me: I am learning. Do one step at a time. After each step, stop,
tell me what you changed and WHY, and wait for me before the next step.
```

---

## Phase 1 — Foundations

These three come first because every later section builds on them.

### Prompt 1 — Design system and motion system

```
Goal: one consistent design system and one motion system for the whole app.

1. Audit app/globals.css and the components. List any hard-coded colours, font
   sizes, radii or shadows that should be tokens, and replace them with tokens.
2. Add tokens for: spacing scale, radius scale (sm/md/lg/xl/full), elevation
   (shadow-1..4), and a dark theme (the `dark` custom variant already exists).
3. Install `motion` (the successor to framer-motion). Create lib/motion.ts with
   shared presets:
   - durations: fast 150ms, base 250ms, slow 400ms
   - easings: standard, emphasized, and a spring for interactive elements
   - variants: fadeIn, slideUp, slideInRight/Left (for step flows), scaleIn
     (for modals), staggerChildren (for lists)
   - a useReducedMotion wrapper so every preset turns into a plain fade when the
     user prefers reduced motion.
4. Build these shared UI primitives in components/ui/ using those tokens and
   presets: Button (primary, secondary, ghost, danger; loading state), Input,
   MoneyInput (formats as you type, currency prefix), Card, Modal/Sheet (slides
   up on mobile, scales in on desktop, focus trap, Esc to close), Toast,
   Skeleton, EmptyState, Badge, Tabs (animated underline), Switch, ProgressBar,
   AnimatedNumber (counts up to a value).
5. Make a /preview/ui page that shows every primitive in every state, light and
   dark, so I can check them by eye.

Done when: /preview/ui shows all primitives, dark mode works, and toggling
"reduce motion" in the OS removes all movement except fades.
```

### Prompt 2 — Real routes and page transitions

```
Goal: replace the `view` state switch in app/page.tsx with real App Router URLs,
and animate between pages.

1. Create route groups:
   - app/(public)/: /login, /signup, /forgot-pin, /session-expired
   - app/(app)/: /dashboard, /transfer, /transactions, /transactions/[id],
     /cards, /cards/[id], /cards/[id]/activate, /cards/[id]/replace,
     /cards/[id]/track, /loans, /loans/apply, /goals, /goals/[id],
     /analytics, /investments, /rewards, /support, /settings and one route per
     settings sub-page.
2. Add middleware.ts: no valid session cookie on an (app) route -> redirect to
   /login?next=<path>. Logged-in user on /login -> redirect to /dashboard.
3. app/(app)/layout.tsx holds TopAppBar, BottomNavBar (mobile) and a side nav
   (desktop, >= 1024px). The active nav item has an animated indicator that
   slides between items.
4. Page transitions: wrap page content in a transition that fades and slides
   8px up on enter. Going "deeper" (list -> detail) slides in from the right;
   going back slides from the left. Keep the nav bars still during transitions.
5. Move the 5-minute inactivity timer into a SessionProvider. At 60 seconds left,
   show a modal "Still there?" with a countdown ring and a "Stay signed in"
   button that calls a new /api/auth/refresh. At 0, log out and go to
   /session-expired.
6. Keep every existing screen component; only move where it is rendered.
   Delete the `view` switch when done.

Done when: every screen has its own URL, browser back/forward works, refreshing
keeps you on the same page, and a logged-out visit to /cards lands on /login and
returns to /cards after login.
```

### Prompt 3 — Data layer pattern

```
Goal: one standard way for the client to read and change server data, before we
build each feature.

1. Install @tanstack/react-query and zod. Add a QueryProvider in the (app) layout.
2. Create lib/api/ with a small typed fetch helper: it throws a typed ApiError
   on non-2xx, and on 401 sends the user to /session-expired.
3. Create lib/validation/ for zod schemas shared by API routes and forms.
4. Create a standard API route shape: getSessionUser() -> 401 if missing ->
   zod parse -> do the work -> JSON. Errors return { error: { code, message } }.
5. Add a per-user rate limiter for sensitive routes (login, PIN checks,
   transfers): an in-memory one is fine for now; say where Redis would go.
6. Move /api/auth/me onto this pattern as the worked example, and write a short
   docs/api-pattern.md explaining it.

Done when: /api/auth/me uses the pattern and the dashboard's account query goes
through react-query with a skeleton while it loads.
```

---

## Phase 2 — Getting in

### Prompt 4 — Login

```
Section: Login (components/LoginForm.tsx, /api/auth/login).

Design: split layout on desktop: left a brand panel (navy gradient, a slowly
drifting mint glow, a short tagline); right the form. Mobile: form only, brand
mark on top.

Build:
- Username field and a 4-digit PIN entered as four boxes that auto-advance,
  accept paste, and support backspace across boxes.
- "Show PIN" toggle, "Remember username" (localStorage, username only, never PIN).
- On wrong PIN: the PIN boxes shake (respect reduced motion), clear, and show
  "Incorrect PIN, N attempts left". After 5 failed tries, lock the account for
  15 minutes server-side (add failedAttempts and lockedUntil to User).
- On success: button turns into a check, then the page transitions to
  /dashboard (or ?next=).
- Server: constant-time compare via bcrypt, same error for "no user" and
  "wrong PIN", rate limit by IP and by username, httpOnly + secure + sameSite
  cookie.
- Links to /signup and /forgot-pin.

Done when: login works, lockout works and survives a server restart, and the
error message never reveals whether a username exists.
```

### Prompt 5 — Signup (6 steps)

```
Section: Signup (components/signup/*, /api/auth/signup).
Steps exist: Email, Personal, KYC, Phone OTP, PIN, Success.

Design: a progress bar at the top that fills smoothly between steps; each step
slides in from the right going forward and from the left going back. The
"Continue" button stays pinned at the bottom on mobile.

Build:
- Keep form state in one reducer with the zod schema per step; validate on blur
  and on Continue; keep data if the user goes back.
- Save a draft in sessionStorage so a refresh doesn't lose progress.
- Email: check availability with a debounced call to /api/auth/check-email.
- Personal: name, date of birth (must be 18+), address.
- KYC: ID type + document upload (drag and drop, preview, size/type checks).
  Store uploads locally in /uploads for now; mark the user kycStatus = PENDING.
  Fake an approval after 10 seconds with a status the dashboard can show.
- Phone OTP: server generates a 6-digit code, stores its hash with a 5-minute
  expiry, logs it to the server console (no SMS provider). Six boxes like the
  PIN, a resend timer, 3 tries.
- PIN: enter + confirm, reject 1234/0000/1111-style PINs, show strength hints.
- Success: confetti burst (small, reduced-motion safe), the new account number
  revealed with a count-up, button "Go to my account" -> logs in.
- Server: create User + first Account (+ a welcome DEPOSIT transaction of
  EUR 1,000 so the demo has money) in one prisma.$transaction.

Done when: a new user can sign up end to end, land on the dashboard with
EUR 1,000, and log out and back in.
```

### Prompt 6 — Forgot PIN and session expired

```
Section: Forgot PIN (components/forgot-pin/ForgotPinPage.tsx) and Session
expired (components/SessionExpiredPage.tsx).

Forgot PIN:
- Steps: username + email -> 6-digit code (same OTP service as signup, logged to
  console) -> new PIN + confirm -> success. Same step transitions as signup.
- Server always answers "If the account exists, we sent a code" so it never
  reveals accounts. Changing the PIN deletes all the user's sessions.

Session expired:
- Calm illustration, the reason ("You were inactive for 5 minutes"), a "Sign in
  again" button that keeps ?next= so the user returns where they were.

Done when: PIN reset works end to end and old sessions stop working afterwards.
```

---

## Phase 3 — Core banking

### Prompt 7 — Database expansion

```
Goal: replace the mock data in lib/data.ts with real tables. Schema only in
this step; no UI changes.

Add Prisma models (with sensible indexes and onDelete rules):
- Account: add type (CHECKING, SAVINGS, INVESTMENT, CREDIT), name, iban,
  status. A user can have several.
- Transaction: add category (enum matching TransactionCategory in lib/types.ts),
  merchant, counterpartyName, status (PENDING, COMPLETED, FAILED, REVERSED),
  reference, balanceAfter.
- Payee (saved recipients), Card, CardDelivery + DeliveryEvent, Loan +
  LoanPayment, Goal + GoalContribution, Bill, Budget, Notification,
  RewardPoints + RewardRedemption, Holding (investments), SupportTicket +
  SupportMessage, UserSettings (notification prefs, privacy toggles, limits),
  Passkey, LinkedAccount, AuditLog (login, PIN change, transfer, card freeze...).

Then write prisma/seed.ts that creates a demo user "demo" / PIN 1111 with
6 months of realistic transactions across categories, two cards, one loan,
three goals, bills, budgets and holdings, so every screen has data.

Explain the relationships to me with a small diagram before writing code.

Done when: `pnpm prisma migrate dev` and `pnpm prisma db seed` both run clean.
```

### Prompt 8 — Dashboard

```
Section: Dashboard (components/Dashboard.tsx, components/banking/*).

Design: greeting with time of day ("Good morning, <first name>"), then
BalanceHeroCard, AccountsCarousel, QuickActions, SpendingAnalytics,
UpcomingBills, RecentActivity. On desktop use a 12-column grid: hero + activity
left, bills + spending right.

Build:
- GET /api/dashboard returns everything in one call; render with react-query
  and per-card skeletons.
- Balance hero: AnimatedNumber count-up on load, an eye button that blurs all
  amounts app-wide (saved in UserSettings), a small 30-day sparkline.
- Accounts carousel: swipe on touch, arrow keys on desktop, snap points,
  dots indicator; selecting an account filters RecentActivity.
- Quick actions: Send, Request, Top up, Pay bill. Each opens its flow; buttons
  have a press-scale micro-interaction.
- Recent activity: last 8 transactions, grouped by day, list items stagger in;
  "See all" -> /transactions.
- Upcoming bills: next 3 with days-left badges (red under 3 days); "Pay now"
  opens a confirm sheet and creates a real transaction.
- Pull-to-refresh on mobile.

Done when: the dashboard shows only database data for the logged-in user and
paying a bill updates the balance and activity without a page reload.
```

### Prompt 9 — Transfers

```
Section: Transfer (components/transfer/*). UI exists: select accounts ->
details -> review -> PIN pad -> receipt. Today nothing is saved.

Build the backend:
- POST /api/transfers: body { fromAccountId, to: { accountId | payeeId |
  username }, amount, note, idempotencyKey } plus the PIN.
- Check: session, ownership of fromAccountId, PIN (bcrypt, counts toward
  lockout), amount > 0, enough balance, daily limit from UserSettings,
  account not frozen.
- In one prisma.$transaction with row locking (SELECT ... FOR UPDATE through
  $queryRaw) debit sender, credit recipient, write two Transaction rows sharing
  a transferGroupId, write an AuditLog row, create a Notification for the
  recipient.
- Same idempotencyKey twice returns the first result instead of sending twice.

Build the front end:
- Step 1: pick from your accounts (shows balance) and a recipient: own account,
  saved payee, or search users by username (debounced).
- Step 2: MoneyInput, quick amounts (20/50/100), note, "Save as payee".
  Show remaining daily limit live.
- Step 3: review card; "Edit" jumps back to a step.
- PIN pad: existing overlay; on wrong PIN shake; on success the overlay morphs
  into the receipt.
- Receipt: animated check, amount, reference, "Share" (copy text) and
  "Download PDF".
- Steps slide like signup; the Continue button disables while invalid.
- After success, invalidate dashboard and transactions queries.

Done when: money moves between two seeded users, both see it, balances are
correct, double-clicking "Send" sends once, and a transfer over the balance
fails with a clear message and no change.
```

### Prompt 10 — Transactions history

```
Section: new /transactions and /transactions/[id] pages (reuse
components/TransactionList.tsx and OperationCard.tsx where they fit).

Build:
- GET /api/transactions with cursor pagination, filters (account, date range,
  category, in/out, min/max amount) and search (merchant, note, counterparty).
- List grouped by day with a sticky day header; infinite scroll with a
  skeleton row at the bottom.
- Filter sheet with chips; active filters show as removable chips above the
  list; filters are kept in the URL so they survive refresh and are shareable.
- Detail page: amount, status timeline, category (editable; changing it
  updates analytics), merchant, map placeholder, "Report a problem" -> opens a
  support ticket prefilled with the transaction.
- Export the current filtered list to CSV.

Done when: 6 months of seeded data scroll smoothly, filters and search combine,
and editing a category shows up in Analytics.
```

---

## Phase 4 — Products

### Prompt 11 — Cards

```
Section: Cards (components/cards/*): list, details modal, activate, replace,
track delivery.

Design: cards rendered by CardVisual with a subtle 3D tilt that follows the
pointer (off on touch and reduced motion), a glossy sheen, and a flip
animation to show the back (CVV).

Build (API under /api/cards):
- List physical and virtual cards from the database.
- Reveal number/expiry/CVV: requires PIN, shown for 30 seconds with a
  countdown, then masked again. Copy buttons with a "Copied" toast.
- Freeze/unfreeze: a switch with optimistic update and rollback on error;
  frozen cards render greyed with a snowflake badge. Transfers and card
  payments check this.
- Per-card settings: online payments, contactless, ATM, abroad, spending
  limit slider.
- Create a virtual card: instant, card "prints" in with an animation.
- Activate: enter last 4 digits + set card PIN -> status ACTIVE.
- Replace (lost/stolen/damaged): reason, confirm address, old card is blocked
  at once, new card created as PENDING_DELIVERY.
- Track delivery: vertical timeline from DeliveryEvent rows; the current stage
  pulses. A dev-only button advances the stage so the demo can be shown.

Done when: freezing a card is saved, a replaced card goes through delivery to
activation, and revealing details needs the PIN.
```

### Prompt 12 — Loans

```
Section: Loans (components/loan/*, lib/loan.ts).

Build:
- Loan centre: active loans with progress rings (paid vs remaining), next
  payment date, RepaymentsTable from LoanPayment rows.
- Apply: Step1Configure with amount and term sliders; monthly payment, total
  interest and APR update live (use lib/loan.ts amortization) with
  AnimatedNumber. A small chart of principal vs interest over time.
- Then purpose, income, review, PIN, decision.
- Decision rule (simple, explained in the UI): approve if amount <= 10x the
  average monthly deposit over 3 months and the user has no overdue loan.
  Approval shows a celebratory screen and credits the money as a LOAN
  transaction; rejection explains why with next steps.
- Make a payment early: picks an account, updates the loan and balance.
- Full amortization schedule downloadable as CSV.

Done when: applying credits the account, repayments reduce the loan, and the
numbers match lib/loan.ts to the cent.
```

### Prompt 13 — Savings goals

```
Section: Goals (components/goals/*).

Build:
- List: TotalSavingsCard, FeaturedGoalCard, GoalCard grid; NewGoalCTA opens a
  create sheet: name, emoji/icon, target, date, cover colour.
- Each goal shows a progress ring that animates to its value; monthly amount
  needed to hit the date.
- Detail: add money / withdraw (real Transactions between checking and the
  goal), GoalActivityTable from GoalContribution, edit and delete (with
  confirm; money returns to checking).
- Round-ups: optional toggle; each card payment rounds up to the next euro into
  the goal (apply in the transaction creation code).
- Reaching the target: confetti, a "Goal reached" badge, a notification.

Done when: money moved into a goal leaves checking, shows in the goal, and
round-ups work on a seeded card payment.
```

### Prompt 14 — Analytics and budgets

```
Section: Analytics (components/analytics/*). Use the dataviz skill for every
chart.

Build (GET /api/analytics?range=):
- Range tabs: this month, 3 months, 6 months, year, with an animated underline.
- MonthlyTrendCard: income vs spending bars, tap a month to filter the page.
- CategoryDonutCard: segments animate in; tapping a segment lists that
  category's transactions.
- TopMerchantsCard: ranked list with bars.
- BudgetsCard: per-category monthly budgets from the Budget table; create /
  edit / delete; bar goes amber at 80% and red at 100%; crossing 80% creates a
  Notification once.
- Insights strip: 2-3 plain-language facts computed on the server ("You spent
  18% less on dining than last month").
- All numbers come from Transaction rows, not mock data.

Done when: changing a transaction's category changes the charts, and budget
alerts fire once per month per category.
```

### Prompt 15 — Investments

```
Section: Investments (components/investments/InvestmentsPage.tsx).

This is a demo, so prices are simulated, and the UI must say so clearly.

Build:
- Holding table: symbol, name, quantity, average cost, current price, gain/loss.
- A server price simulator: a seeded random walk per symbol, updated every
  minute, stored in a PricePoint table. Never call a real market API.
- Portfolio value chart with range tabs (1D, 1W, 1M, 1Y, All); hover shows a
  crosshair and value.
- Buy/sell sheet: amount or quantity toggle, estimated shares, PIN confirm;
  moves money between checking and the investment account with real
  Transactions.
- Prices that change flash green/red briefly.

Done when: buying and selling changes holdings and balances correctly and the
page clearly labels prices as simulated.
```

### Prompt 16 — Rewards

```
Section: Rewards (components/rewards/RewardsPage.tsx).

Build:
- Points earned on card spending (1 point per euro, 2x in a featured category
  that changes monthly), stored in RewardPoints with a history.
- Tier progress (Bronze/Silver/Gold) with an animated bar and what the next
  tier unlocks.
- Catalogue: cashback to account, donate, goal boost. Redeeming writes a
  RewardRedemption and, for cashback, a Transaction.
- Referral code with copy and share.

Done when: a seeded card payment earns points and redeeming cashback adds money.
```

---

## Phase 5 — Account and help

### Prompt 17 — Settings

```
Section: Settings (components/settings/*): Profile, Security, Passkeys,
Notifications, Privacy, Limits, Linked accounts, Close account.

All values read and write UserSettings / User through /api/settings/*.
Toggles update optimistically with a toast; text fields save with an explicit
Save button that shows a "Saved" check.

- Profile: avatar upload with crop, name, email (change needs re-verification
  code), phone, address.
- Security: change PIN (old + new + confirm), list active sessions with device
  and time and a "Sign out" per session and "Sign out everywhere", login
  history from AuditLog, 2-step verification toggle.
- Passkeys: real WebAuthn with @simplewebauthn/server and /browser: add, name,
  remove; allow passkey login on /login.
- Notifications: per channel (push, email, in-app) per type (transactions,
  bills, budgets, security); quiet hours.
- Privacy: hide balances by default, analytics opt-out, download my data
  (JSON export of everything we store), and a short plain-language summary.
- Limits: daily transfer, card, ATM limits with sliders; raising a limit takes
  effect after 24 hours (store pending change), lowering is instant.
- Linked accounts: add an external bank by IBAN (validate checksum), verify
  with two micro-deposits the user confirms.
- Close account: CloseAccountConfirm; balance must be zero or moved first;
  type "CLOSE" + PIN; soft delete; log out.

Done when: every toggle survives a refresh, and signing out a session from
another browser really ends it.
```

### Prompt 18 — Notifications centre

```
Goal: a working in-app notification system (components/Notification.tsx is a
simple toast today).

Build:
- Bell in TopAppBar with an unread count badge that pops when it changes.
- Panel (sheet on mobile, dropdown on desktop) listing Notification rows
  grouped Today / Earlier; swipe or button to mark read; "Mark all read".
- Server-sent events endpoint /api/notifications/stream so new notifications
  arrive live (incoming transfer, bill due, budget alert, card frozen, login
  from a new device).
- Clicking a notification deep-links to the right page.
- Respect the Notifications settings from Prompt 17.

Done when: user A sends money to user B and B's bell updates without a refresh.
```

### Prompt 19 — Support

```
Section: Support (components/support/SupportPage.tsx).

Build:
- Searchable FAQ with an accordion (smooth height animation).
- Tickets: create (topic, message, optional linked transaction), list with
  status badges, thread view with messages.
- Live chat: a chat panel backed by the Claude API (claude-sonnet-5-5) acting as
  a support assistant. It can read only the logged-in user's data through
  server-side tools (balance, recent transactions, card status), never moves
  money, and offers "Talk to a person" which creates a ticket. Stream replies
  with a typing indicator.
- Read the claude-api skill before writing the chat code.

Done when: the assistant answers "why was I charged twice at <merchant>?" from
real data and can turn the chat into a ticket.
```

### Prompt 20 — System pages

```
Section: 404 (NotFoundPage), Maintenance (MaintenancePage), plus global error
and loading states.

- 404: friendly illustration with a gentle float animation, search box, links
  to Dashboard and Support.
- Maintenance: shown when MAINTENANCE_MODE=true via middleware; shows expected
  end time with a countdown.
- app/(app)/error.tsx and global-error.tsx: plain message, "Try again", error
  id for support; log the error server-side.
- loading.tsx per route group that matches each page's skeleton.
- An offline banner that slides down when the browser goes offline.

Done when: each state can be triggered and looks deliberate, not broken.
```

---

## Phase 6 — Polish and ship

### Prompt 21 — Responsive, accessibility and dark mode pass

```
Go through every page at 360px, 768px, 1024px and 1440px, in light and dark.

- Fix layout breaks; desktop gets the side nav and multi-column layouts,
  mobile gets the bottom nav and sheets.
- Accessibility: keyboard reachable everything, visible focus, labels on every
  input, aria-live for balances and toasts, colour contrast AA, modals trap
  focus, charts have a text summary.
- Theme switch in Settings (light / dark / system) with a smooth cross-fade.
- Run Lighthouse and axe on the main pages and fix what they find.

Report what you changed per page.
```

### Prompt 22 — Tests

```
Add tests:
- Vitest unit tests for lib/loan.ts, lib/format.ts, money maths, zod schemas.
- Integration tests for API routes against a test Postgres database: login
  lockout, transfer (success, insufficient funds, idempotency, concurrent
  transfers cannot overdraw), card freeze blocks payments.
- Playwright end-to-end: sign up -> transfer -> see it in history -> log out;
  and session timeout.
Add `pnpm test` and `pnpm test:e2e` scripts.
```

### Prompt 23 — Deploy

```
Deploy Bankist:
- Postgres on Neon (or Supabase), app on Vercel.
- Environment variables documented in .env.example (never commit .env).
- Run migrations on deploy; seed the demo user on the hosted database.
- Security headers (CSP, HSTS, frame-ancestors), secure cookies in production.
- A "Demo" banner on the login page with the demo credentials and a note that
  this is a portfolio project, not a real bank.
- README with screenshots, the architecture diagram, and how to run locally.
Walk me through each step before running anything that touches an outside
service.
```
