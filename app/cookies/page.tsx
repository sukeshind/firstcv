'use client';

import React from 'react';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import { useConsent } from '@/components/providers/consent-provider';
import { GlassButton } from '@/components/ui/glass-button';

export default function CookiesPage() {
  const { prefs, openManager, acceptEssentialOnly, acceptAll } = useConsent();

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
          Cookie preferences
        </p>
        <h1 className="text-section text-[var(--fg)]">Cookies &amp; privacy settings</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Non-essential analytics stay completely disabled until you explicitly opt in.
        </p>
      </header>

      <div className="glass-card space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]">
          <Shield className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
          Current choices
        </div>
        <dl className="divide-y divide-[var(--border)] text-sm">
          <div className="flex justify-between py-2.5">
            <dt className="text-[var(--fg-muted)]">Essential cookies</dt>
            <dd className="font-semibold text-[var(--fg)]">Always on</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-[var(--fg-muted)]">Preferences</dt>
            <dd className="font-semibold text-[var(--fg)]">
              {prefs.preferences ? 'Enabled' : 'Not enabled'}
            </dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-[var(--fg-muted)]">Anonymous analytics</dt>
            <dd className="font-semibold text-[var(--fg)]">
              {prefs.analytics ? 'Accepted' : 'Off'}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2 pt-2">
          <GlassButton variant="primary" size="sm" onClick={openManager}>
            Manage preferences
          </GlassButton>
          <GlassButton variant="secondary" size="sm" onClick={() => void acceptEssentialOnly()}>
            Essential only
          </GlassButton>
          <GlassButton variant="secondary" size="sm" onClick={() => void acceptAll()}>
            Accept all
          </GlassButton>
        </div>
      </div>

      <p className="text-sm text-[var(--fg-muted)]">
        Read full details in our{' '}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-[var(--fg)]">
          Privacy Policy
        </Link>
        .
      </p>
    </article>
  );
}
