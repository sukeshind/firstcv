'use client';

import React, { useEffect, useState } from 'react';
import { LOADING_STATUS_LINES } from '@/config/site';
import { GlassButton } from '@/components/ui/glass-button';

export function ShimmerLoader({ onCancel }: { onCancel?: () => void }) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const timer = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % LOADING_STATUS_LINES.length);
    }, 2300);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="relative mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-12"
      aria-live="polite"
      aria-busy="true"
    >
      {/* Ambient soft orange glow behind skeleton page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-1/2 h-80 -translate-y-1/2 rounded-full bg-[#FF6A1A]/20 blur-[90px]"
      />

      <span className="sr-only">Generating your resume</span>

      {/* Skeleton A4 resume card with orange shimmer sweep */}
      <div className="glass-card relative w-full max-w-md space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="space-y-2.5">
          <div className="shimmer-bar h-7 w-2/3 rounded-lg" />
          <div className="shimmer-bar h-3.5 w-full rounded-md" />
        </div>

        <div className="space-y-2 pt-2">
          <div className="shimmer-bar h-3.5 w-1/4 rounded-md" />
          <div className="shimmer-bar h-3 w-full rounded-md" />
          <div className="shimmer-bar h-3 w-11/12 rounded-md" />
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="shimmer-bar h-3.5 w-1/3 rounded-md" />
          <div className="shimmer-bar h-3.5 w-3/4 rounded-md" />
          <div className="shimmer-bar h-3 w-full rounded-md" />
          <div className="shimmer-bar h-3 w-5/6 rounded-md" />
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="shimmer-bar h-3.5 w-2/5 rounded-md" />
          <div className="shimmer-bar h-3 w-full rounded-md" />
          <div className="shimmer-bar h-3 w-4/5 rounded-md" />
          <div className="shimmer-bar h-3 w-10/12 rounded-md" />
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <div className="shimmer-bar h-6 w-16 rounded-full" />
          <div className="shimmer-bar h-6 w-20 rounded-full" />
          <div className="shimmer-bar h-6 w-14 rounded-full" />
          <div className="shimmer-bar h-6 w-24 rounded-full" />
        </div>
      </div>

      {/* Rotating honest status line (no fake percentage!) */}
      <div className="relative z-10 mt-8 text-center">
        <p className="text-lg font-bold tracking-tight text-[var(--fg)]">
          {LOADING_STATUS_LINES[lineIndex]}
        </p>
        <p className="mt-1.5 text-xs text-[var(--fg-muted)]">
          Formatting your details into an ATS-friendly layout. Facts only.
        </p>
      </div>

      {onCancel ? (
        <div className="relative z-10 mt-6">
          <GlassButton variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </GlassButton>
        </div>
      ) : null}
    </div>
  );
}
