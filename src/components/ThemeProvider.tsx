"use client";

import React, { ReactNode } from 'react';
import { ThemeProvider as NextThemeProvider } from 'next-themes';

interface ThemeProviderProps {
  children: ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
  // Cast to any to prevent TypeScript/React 19 types conflicts during compilation
  const Provider = NextThemeProvider as any;

  return (
    <Provider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
    >
      {children}
    </Provider>
  );
}
