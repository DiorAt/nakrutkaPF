import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Priliv - Web Traffic Simulation Platform',
  description: 'Advanced web traffic simulation platform with browser automation, proxy management, and detailed analytics.',
  keywords: ['web traffic', 'simulation', 'automation', 'seo', 'browser automation', 'proxy'],
  openGraph: {
    title: 'Priliv - Web Traffic Simulation Platform',
    description: 'Advanced web traffic simulation platform with browser automation, proxy management, and detailed analytics.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Priliv - Web Traffic Simulation Platform',
    description: 'Advanced web traffic simulation platform with browser automation, proxy management, and detailed analytics.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
