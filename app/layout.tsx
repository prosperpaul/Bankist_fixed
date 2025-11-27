import type {Metadata} from 'next';
import './globals.css';
import {Poppins} from 'next/font/google';

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Bankist - Morden Banking',
  description: 'Modern banking made simple',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='grad' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%238000ff'/><stop offset='100%' stop-color='%23e100ff'/></linearGradient></defs><rect width='100' height='100' fill='url(%23grad)' rx='20'/><text x='50' y='65' font-size='70' text-anchor='middle' fill='white' font-family='Arial'>B</text></svg>"
        />
      <body className={poppins.className}>{children}</body>
    </html>
  );
}