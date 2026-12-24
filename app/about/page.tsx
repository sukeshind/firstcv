import type { Metadata } from 'next';
import Link from 'next/link';
import { GlassButton } from '@/components/ui/glass-button';

export const metadata: Metadata = {
  title: 'About',
  description: 'About FirstCV, a resume builder created by Awatus for freshers and students in India.',
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
          About FirstCV
        </p>
        <h1 className="text-section text-[var(--fg)]">Honest tools for your first application</h1>
      </header>

      <div className="space-y-4 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
        <p>
          FirstCV is a product by <strong className="text-[var(--fg)]">Awatus</strong> built for
          students, freshers, career switchers, and early professionals in India.
        </p>
        <p>
          Most resume tools lock clean downloads behind steep subscriptions or push flashy layouts
          that break when Applicant Tracking Systems read them. FirstCV keeps things calm, single
          column, selectable, and free for freshers — with projects and internships placed front and
          centre when you do not have full-time experience yet.
        </p>
        <p>
          We never promise jobs, interviews, or guaranteed ATS scores. Instead, we focus on clean
          formatting, truthful wording grounded strictly in the facts you enter, and instant PDF and
          DOCX exports you control.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/build">
          <GlassButton variant="primary">Open Resume Builder</GlassButton>
        </Link>
        <Link href="/contact">
          <GlassButton variant="secondary">Contact us</GlassButton>
        </Link>
      </div>
    </article>
  );
}
