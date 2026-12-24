import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/legal/legal-page-shell';
import { SafeEmail } from '@/components/ui/safe-email';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'FirstCV runs 100% locally in your browser with zero accounts and zero backend storage.',
};

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" lastUpdated="December 2026">
      <p>
        FirstCV is a free, open-source, <strong>100% browser-local</strong> ATS resume builder.
        Questions? Contact{' '}
        <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" />.
      </p>

      <section className="space-y-2">
        <h2>1. Your resume data stays on your device</h2>
        <p>
          FirstCV has no user accounts, no sign-ins, no backend database, and no third-party AI API
          calls. Everything you type in the builder and save in &ldquo;My Resumes&rdquo; is stored
          strictly inside your own browser&apos;s <code>localStorage</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2>2. Cookies &amp; preferences</h2>
        <p>
          FirstCV uses essential local storage to remember your theme preference (Light / Dark /
          System), cookie choice, and saved resume drafts. Optional anonymous analytics are never
          loaded unless you accept them via the cookie banner.
        </p>
      </section>

      <section className="space-y-2">
        <h2>3. Deleting your data</h2>
        <p>
          You can delete any individual resume or click &ldquo;Clear all&rdquo; on the{' '}
          <a href="/dashboard" className="underline underline-offset-4 hover:text-[var(--fg)]">
            My Resumes
          </a>{' '}
          page at any time, or clear your browser site data.
        </p>
      </section>

      <section className="space-y-2">
        <h2>4. Security</h2>
        <p>
          Generated HTML templates are sanitized with DOMPurify and rendered inside a sandboxed{' '}
          <code>&lt;iframe sandbox=&quot;allow-same-origin&quot;&gt;</code> with scripts blocked.
          No online tool is guaranteed unhackable, so please report any issue to{' '}
          <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" />.
        </p>
      </section>
    </LegalPageShell>
  );
}
