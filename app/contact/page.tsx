import type { Metadata } from 'next';
import { LEGAL_CONFIG } from '@/config/legal';
import { SafeEmail } from '@/components/ui/safe-email';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact and Grievance Officer details for FirstCV by Awatus.',
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-2 border-b border-[var(--border)] pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
          Contact &amp; Grievance
        </p>
        <h1 className="text-section text-[var(--fg)]">Contact us</h1>
      </header>

      <div className="glass-card space-y-4 rounded-3xl p-6 text-sm text-[var(--fg-muted)] sm:text-base">
        <dl className="space-y-4">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">Email</dt>
            <dd className="mt-1">
              <SafeEmail className="font-semibold text-[var(--accent-text)] underline underline-offset-4 hover:text-[var(--fg)]" />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">
              Grievance Officer
            </dt>
            <dd className="mt-1 text-[var(--fg)]">{LEGAL_CONFIG.grievanceOfficerName}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">Business</dt>
            <dd className="mt-1 text-[var(--fg)]">
              {LEGAL_CONFIG.legalOperatorName}, operating as Awatus, {LEGAL_CONFIG.legalAddress},
              India
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">
              Response time
            </dt>
            <dd className="mt-1 text-[var(--fg)]">
              We reply within {LEGAL_CONFIG.contactReplyTimeline}.
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
