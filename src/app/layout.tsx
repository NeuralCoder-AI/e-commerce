import React, { ReactNode } from 'react';
import ThemeProvider from '@/src/components/ThemeProvider';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import '@/src/index.css';

export const metadata = {
  title: 'Maison Luxe - Haute Couture',
  description: 'Application e-commerce de vêtements de luxe.',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 transition-colors duration-300">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
