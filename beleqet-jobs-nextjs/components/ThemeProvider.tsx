'use client';

import React from 'react';
import { ThemeProvider } from 'next-themes';
import { THEME_STORAGE_KEY } from '@/store/transcription.store';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeWrapper({ children }: ThemeProviderProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      storageKey={THEME_STORAGE_KEY}
      enableColorScheme
      disableTransitionOnChange={false}
    >
      {children}
    </ThemeProvider>
  );
}
