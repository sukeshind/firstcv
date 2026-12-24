'use client';

import React from 'react';
import Link from 'next/link';
import { GlassButton } from '@/components/ui/glass-button';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-[var(--accent-text)]">
        Something went wrong
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)]">
        We hit an unexpected issue
      </h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        Your saved drafts remain safe on your device. Try reloading this page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <GlassButton variant="primary" onClick={reset}>
          Try again
        </GlassButton>
        <Link href="/">
          <GlassButton variant="secondary">Go home</GlassButton>
        </Link>
      </div>
    </section>
  );
}
