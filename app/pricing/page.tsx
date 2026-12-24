import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import { GlassButton } from '@/components/ui/glass-button';

export const metadata: Metadata = {
  title: 'Free & Open Source',
  description:
    'FirstCV is 100% free and MIT open source. No sign-in, no API keys, no subscriptions, and no paywalls.',
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6A1A]/35 bg-[#FF6A1A]/12 px-3.5 py-1 text-xs font-bold text-[var(--accent-text)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          MIT Open Source
        </span>
        <h1 className="text-section mt-4 text-[var(--fg)]">₹0 forever</h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          FirstCV is completely free and open source. There are no accounts, no sign-ins, no API
          keys, no credits, and no paywalls.
        </p>
      </div>

      <section className="glass-card mt-10 rounded-3xl border-[#FF6A1A]/40 p-7 sm:p-9">
        <p className="flex items-baseline gap-2">
          <span className="text-5xl font-extrabold text-[var(--fg)]">₹0</span>
          <span className="text-sm text-[var(--fg-muted)]">for everyone · no card required</span>
        </p>
        <ul className="mt-6 space-y-3 text-sm text-[var(--fg)]">
          {[
            'Unlimited resumes saved privately in your browser',
            'Four single-column ATS-safe A4 HTML+CSS templates',
            'Transparent 0–100 ATS formatting readiness checklist',
            'Unlimited instant PDF, DOCX, and HTML downloads',
            'Optional job-description keyword matching (local, offline)',
            'Zero sign-in, zero backend database, zero third-party APIs',
          ].map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Link href="/build" className="block">
            <GlassButton variant="primary" size="lg" className="w-full">
              Start Building Free
            </GlassButton>
          </Link>
        </div>
      </section>
    </div>
  );
}
