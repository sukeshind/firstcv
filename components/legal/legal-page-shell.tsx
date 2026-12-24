import React from 'react';
import { hasUnresolvedLegalPlaceholders, LEGAL_POLICY_VERSION } from '@/config/legal';

export function LegalPageShell({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}) {
  const showDraftNotice = hasUnresolvedLegalPlaceholders();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-3 border-b border-[var(--border)] pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
          Legal · Version {LEGAL_POLICY_VERSION}
        </p>
        <h1 className="text-section text-[var(--fg)]">{title}</h1>
        <p className="text-xs text-[var(--fg-muted)]">Last updated: {lastUpdated}</p>
      </header>

      {showDraftNotice ? (
        <div className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-[var(--fg)]">
          <strong>DRAFT notice:</strong> This document still contains bracketed placeholders to be
          filled in and reviewed by an Indian lawyer before public launch. Production builds remain
          blocked until every placeholder in <code>config/legal.ts</code> is resolved.
        </div>
      ) : null}

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)] [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[var(--fg)] [&_strong]:text-[var(--fg)] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
