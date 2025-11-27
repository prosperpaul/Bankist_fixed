
# Bankist Fixed

Bankist Fixed is an upgraded, modern banking web application built with **Next.js**, **TypeScript**, and **Tailwind CSS**.  
It allows users to log in, view transactions, request loans, transfer money, close accounts, and receive real-time notifications. The project demonstrates state management with React hooks, type safety with TypeScript, and responsive UI design with Tailwind CSS.



## Features

- **User Authentication:** Secure login/logout with inactivity auto-logout.
- **Dashboard:** View balances, transactions, and account details dynamically.
- **Transfers & Loans:** Validate and process transfers and loans with interest calculations.
- **Account Management:** Close accounts safely with credential verification.
- **Notifications:** Real-time alerts for account activities.
- **Responsive UI:** Styled using Tailwind CSS for modern look and mobile responsiveness.



## Technologies Used

- **Next.js 13+** – React framework for server-side rendering and routing.
- **TypeScript** – Type safety for improved code reliability.
- **Tailwind CSS** – Utility-first CSS framework for styling.
- **React Hooks** – State and effect management.



## Project Structure

bankist-fixed/
├─ app/
│ ├─ layout.tsx # Root layout with Tailwind and font integration
│ ├─ page.tsx # Main Bankist application component
├─ components/ # LoginForm, Dashboard, Notification, Operation, TransactionList
├─ lib/ # Types and initial account data
├─ styles/
│ └─ globals.css # Tailwind CSS imports
├─ next.config.ts
├─ package.json
└─ tsconfig.json





## Getting Started

1. **Clone the repository**

```bash
git clone <https://github.com/prosperpaul/Bankist_fixed>
cd bankist-fixed

pnpm install
pnpm dev

Open http://localhost:3000
 in your browser.