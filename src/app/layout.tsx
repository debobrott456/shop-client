import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthInitializer } from '@/components/layout/AuthInitializer';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'ShopHive — Small Business Marketplace',
  description: 'Buy and sell with confidence on ShopHive.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-gray-900">
        <Providers>
          <AuthInitializer />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
