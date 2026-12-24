'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { SafeEmail } from '@/components/ui/safe-email';
import { useConsent } from '@/components/providers/consent-provider';

export function SiteFooter() {
  const { openManager } = useConsent();

  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Logo size="md" />
            <p className="max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
              Open-source, privacy-first ATS resume builder for students, freshers, and
              professionals. Zero sign-in, zero API keys — everything runs in your browser.
            </p>
            <p className="text-xs font-medium text-[var(--fg-muted)]">
              MIT Open Source · Built by{' '}
              <a
                href="https://awatus.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--fg)] underline underline-offset-4 hover:text-[var(--accent-text)]"
              >
                Awatus
              </a>
              {' · '}
              <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" />
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">Product</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--fg-muted)]">
              <li>
                <Link href="/build" className="hover:text-[var(--fg)]">
                  Resume Builder
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--fg)]">
                  My Resumes
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[var(--fg)]">
                  Free &amp; Open Source
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--fg)]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--fg)]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">Legal</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--fg-muted)]">
              <li>
                <Link href="/terms" className="hover:text-[var(--fg)]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--fg)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-[var(--fg)]">
                  Refund Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openManager}
                  className="cursor-pointer hover:text-[var(--fg)]"
                >
                  Cookie settings
                </button>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-[var(--fg)]">
                  Cookies page
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border)] pt-6 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FirstCV · MIT Licensed Open Source.</p>
          <p>Formatting checklist helps readiness; we never guarantee interviews or jobs.</p>
        </div>
      </div>
    </footer>
  );
}
