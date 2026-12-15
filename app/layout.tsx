import type { Metadata } from 'next';
import { Familjen_Grotesk, Instrument_Sans } from 'next/font/google';
import './globals.css';

// Tidewater fonts. Next.js downloads them at build time and serves them from
// our own site, so there is no flash of the wrong font while the page loads.
const familjen = Familjen_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-familjen',
  display: 'swap',
});
const instrument = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Bankist — Digital Bank',
  description: 'Modern banking made simple',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. QuillBot) add attributes
    // to <html> before React loads. It only ignores attribute differences on this tag.
    <html lang="en" className={`${familjen.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%230b3a45'/><stop offset='100%' stop-color='%2314606f'/></linearGradient></defs><rect width='100' height='100' fill='url(%23g)' rx='20'/><text x='50' y='65' font-size='60' text-anchor='middle' fill='white' font-family='Arial' font-weight='700'>B</text></svg>"
        />
      </head>
      <body className="bg-background text-on-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
