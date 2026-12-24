'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  mode: ThemeMode;
  resolved: 'light' | 'dark';
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const val = window.localStorage.getItem(SITE_CONFIG.themeStorageKey);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function applyThemeAttribute(resolved: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', resolved);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [resolved, setResolved] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    queueMicrotask(() => {
      const stored = readStoredTheme();
      const initialResolved = stored === 'system' ? resolveSystemTheme() : stored;
      setModeState(stored);
      setResolved(initialResolved);
      applyThemeAttribute(initialResolved);
    });
  }, []);

  useEffect(() => {
    if (mode !== 'system' || typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => {
      const next = mq.matches ? 'light' : 'dark';
      setResolved(next);
      applyThemeAttribute(next);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [mode]);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    const nextResolved = nextMode === 'system' ? resolveSystemTheme() : nextMode;
    setResolved(nextResolved);
    applyThemeAttribute(nextResolved);
    try {
      window.localStorage.setItem(SITE_CONFIG.themeStorageKey, nextMode);
      const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${SITE_CONFIG.themeStorageKey}=${encodeURIComponent(nextMode)}; Path=/; Max-Age=${183 * 86400}; SameSite=Lax${secureFlag}`;
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, resolved, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return { mode: 'dark', resolved: 'dark', setMode: () => undefined };
  }
  return ctx;
}
