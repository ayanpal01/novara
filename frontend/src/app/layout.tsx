import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MainLayoutWrapper from '@/components/layout/MainLayoutWrapper';
import AuthSyncProvider from '@/components/providers/AuthSyncProvider';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ayan Bastralaya | Everyday, considered',
  description: 'Thoughtful everyday clothing, handloom drapes, and tailored wardrobe staples.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${cormorant.variable}`}>
      <body className={`${plusJakarta.className} min-h-screen flex flex-col bg-[#f3f1e8] text-[#193d32] antialiased`}>
        <AuthProvider>
          <AuthSyncProvider>
            <Navbar />
            <MainLayoutWrapper>
              {children}
            </MainLayoutWrapper>
            <Footer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#173c31',
                  color: '#f6f4e9',
                  borderRadius: '4px',
                  fontSize: '13px',
                },
              }}
            />
          </AuthSyncProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
