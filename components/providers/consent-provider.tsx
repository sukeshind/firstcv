'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import * as Switch from '@radix-ui/react-switch';
import { Shield, X } from 'lucide-react';
import { LEGAL_APP_COPY, LEGAL_POLICY_VERSION } from '@/config/legal';
import { SITE_CONFIG } from '@/config/site';
import { GlassButton } from '@/components/ui/glass-button';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  policyVersion: string;
  updatedAt: string;
}

interface ConsentContextValue {
  decided: boolean;
  prefs: CookiePreferences;
  openManager: () => void;
  acceptAll: () => Promise<void>;
  acceptEssentialOnly: () => Promise<void>;
  savePreferences: (next: { preferences: boolean; analytics: boolean }) => Promise<void>;
}

const DEFAULT_PREFS: CookiePreferences = {
  essential: true,
  preferences: false,
  analytics: false,
  policyVersion: LEGAL_POLICY_VERSION,
  updatedAt: '',
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

function readCookiePrefs(): CookiePreferences | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${SITE_CONFIG.cookieConsentKey}=`));
  if (!match) return null;
  try {
    const raw = decodeURIComponent(match.slice(SITE_CONFIG.cookieConsentKey.length + 1));
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      policyVersion: parsed.policyVersion ?? LEGAL_POLICY_VERSION,
      updatedAt: parsed.updatedAt ?? '',
    };
  } catch {
    return null;
  }
}

function writeCookiePrefs(prefs: CookiePreferences): void {
  if (typeof document === 'undefined') return;
  const maxAge = SITE_CONFIG.cookieConsentMaxAgeDays * 86400;
  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${SITE_CONFIG.cookieConsentKey}=${encodeURIComponent(JSON.stringify(prefs))}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secureFlag}`;
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [decided, setDecided] = useState(true);
  const [prefs, setPrefs] = useState<CookiePreferences>(DEFAULT_PREFS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState(true);
  const [draftAnalytics, setDraftAnalytics] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const stored = readCookiePrefs();
      if (stored) {
        setPrefs(stored);
        setDraftPreferences(stored.preferences);
        setDraftAnalytics(stored.analytics);
        setDecided(true);
      } else {
        setDecided(false);
      }
      setHydrated(true);
    });
  }, []);

  // Load cookieless Cloudflare Web Analytics ONLY after explicit analytics consent.
  useEffect(() => {
    if (!hydrated || !prefs.analytics) return;
    const token = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
    if (!token || document.getElementById('cf-web-analytics')) return;
    const script = document.createElement('script');
    script.id = 'cf-web-analytics';
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.head.appendChild(script);
  }, [hydrated, prefs.analytics]);

  const persistChoice = useCallback(async (preferences: boolean, analytics: boolean) => {
    const next: CookiePreferences = {
      essential: true,
      preferences,
      analytics,
      policyVersion: LEGAL_POLICY_VERSION,
      updatedAt: new Date().toISOString(),
    };
    setPrefs(next);
    setDecided(true);
    setDialogOpen(false);
    writeCookiePrefs(next);
  }, []);

  const acceptAll = useCallback(() => persistChoice(true, true), [persistChoice]);
  const acceptEssentialOnly = useCallback(() => persistChoice(false, false), [persistChoice]);
  const savePreferences = useCallback(
    (next: { preferences: boolean; analytics: boolean }) =>
      persistChoice(next.preferences, next.analytics),
    [persistChoice],
  );
  const openManager = useCallback(() => {
    setDraftPreferences(prefs.preferences);
    setDraftAnalytics(prefs.analytics);
    setDialogOpen(true);
  }, [prefs]);

  return (
    <ConsentContext.Provider
      value={{ decided, prefs, openManager, acceptAll, acceptEssentialOnly, savePreferences }}
    >
      {children}

      {/* Fixed bottom glass cookie banner (zero CLS; overlays cleanly) */}
      {hydrated && !decided ? (
        <aside
          aria-label="Cookie preferences"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl pb-safe sm:inset-x-6 sm:bottom-5"
        >
          <div className="glass-card rounded-3xl p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
              <div className="space-y-1 text-sm text-[var(--fg-muted)]">
                <p className="flex items-center gap-2 font-semibold text-[var(--fg)]">
                  <Shield className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  Privacy &amp; cookies
                </p>
                <p className="leading-relaxed">
                  {LEGAL_APP_COPY.cookieBanner.summary}{' '}
                  <Link
                    href="/privacy"
                    className="underline underline-offset-4 hover:text-[var(--fg)]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <GlassButton
                  size="sm"
                  variant="primary"
                  onClick={() => void acceptAll()}
                >
                  {LEGAL_APP_COPY.cookieBanner.acceptPrimary}
                </GlassButton>
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() => void acceptEssentialOnly()}
                >
                  {LEGAL_APP_COPY.cookieBanner.essentialOnly}
                </GlassButton>
                <button
                  type="button"
                  onClick={openManager}
                  className="min-h-[40px] cursor-pointer px-3 text-sm font-medium text-[var(--fg-muted)] underline underline-offset-4 hover:text-[var(--fg)]"
                >
                  {LEGAL_APP_COPY.cookieBanner.manage}
                </button>
              </div>
            </div>
          </div>
        </aside>
      ) : null}

      {/* Preference manager dialog */}
      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm" />
          <Dialog.Content className="glass-card fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6 focus:outline-none">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-lg font-bold text-[var(--fg)]">
                  Cookie settings
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-[var(--fg-muted)]">
                  Non-essential analytics stay off until you choose to enable them. Saved for 6
                  months.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close cookie settings"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-[var(--border)] bg-black/10 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">Essential</p>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                      Your theme preference, cookie choice, and local browser storage. Always active
                      so the app works smoothly with zero sign-in.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border-strong)] px-2.5 py-1 text-xs font-semibold text-[var(--fg)]">
                    Always on
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-black/10 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="cookie-preferences-switch"
                      className="text-sm font-semibold text-[var(--fg)]"
                    >
                      Preferences
                    </label>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                      Remembers your preferred theme and interface settings across visits.
                    </p>
                  </div>
                  <Switch.Root
                    id="cookie-preferences-switch"
                    checked={draftPreferences}
                    onCheckedChange={setDraftPreferences}
                    className="relative h-7 w-12 shrink-0 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--graphite)] data-[state=checked]:bg-[#FF6A1A]"
                  >
                    <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
                  </Switch.Root>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-black/10 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="cookie-analytics-switch"
                      className="text-sm font-semibold text-[var(--fg)]"
                    >
                      Analytics
                    </label>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                      Anonymous, privacy-friendly usage statistics (no advertising or cross-site
                      tracking).
                    </p>
                  </div>
                  <Switch.Root
                    id="cookie-analytics-switch"
                    checked={draftAnalytics}
                    onCheckedChange={setDraftAnalytics}
                    className="relative h-7 w-12 shrink-0 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--graphite)] data-[state=checked]:bg-[#FF6A1A]"
                  >
                    <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
                  </Switch.Root>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/privacy"
                onClick={() => setDialogOpen(false)}
                className="text-xs text-[var(--fg-muted)] underline underline-offset-4 hover:text-[var(--fg)]"
              >
                View cookie table &amp; Privacy Policy
              </Link>
              <div className="flex gap-2">
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() => void acceptEssentialOnly()}
                >
                  Essential only
                </GlassButton>
                <GlassButton
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    void savePreferences({
                      preferences: draftPreferences,
                      analytics: draftAnalytics,
                    })
                  }
                >
                  Save choices
                </GlassButton>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    return {
      decided: true,
      prefs: DEFAULT_PREFS,
      openManager: () => undefined,
      acceptAll: async () => undefined,
      acceptEssentialOnly: async () => undefined,
      savePreferences: async () => undefined,
    };
  }
  return ctx;
}
