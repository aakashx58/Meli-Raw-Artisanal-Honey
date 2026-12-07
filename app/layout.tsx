import type { Metadata } from 'next';
import { Cormorant_Garamond, Poppins } from 'next/font/google';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-cormorant',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Meli — Raw Artisanal Honey',
  description:
    'Pure, raw honey, harvested from wildflowers in untouched landscapes. Rich in flavor, full of nature’s goodness, and crafted the slow, natural way.',
  openGraph: {
    title: 'Meli — Raw Artisanal Honey',
    description:
      'Pure, raw honey, harvested from wildflowers in untouched landscapes. Rich in flavor, full of nature’s goodness, and crafted the slow, natural way.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meli — Raw Artisanal Honey',
    description:
      'Pure, raw honey, harvested from wildflowers in untouched landscapes. Rich in flavor, full of nature’s goodness, and crafted the slow, natural way.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${poppins.variable}`}
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
