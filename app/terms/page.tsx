import type { Metadata } from 'next';
import { LEGAL_CONFIG } from '@/config/legal';
import { LegalPageShell } from '@/components/legal/legal-page-shell';
import { SafeEmail } from '@/components/ui/safe-email';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms & Conditions governing use of FirstCV, a product by Awatus.',
};

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms & Conditions" lastUpdated={LEGAL_CONFIG.termsLastUpdated}>
      <section className="space-y-2">
        <h2>1. Who we are</h2>
        <p>
          FirstCV (the &ldquo;Service&rdquo;) is operated by {LEGAL_CONFIG.legalOperatorName},{' '}
          {LEGAL_CONFIG.legalAddress}, India (&ldquo;we&rdquo;, &ldquo;us&rdquo;). You can contact
          us at <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" />.
        </p>
      </section>

      <section className="space-y-2">
        <h2>2. Acceptance and eligibility</h2>
        <p>
          By ticking the box, creating an account or using the Service, you agree to these Terms and
          our Privacy Policy. You must be at least 18 years old. If you do not agree, do not use the
          Service.
        </p>
      </section>

      <section className="space-y-2">
        <h2>3. What the Service does</h2>
        <p>
          FirstCV helps you create resumes. You enter your details, our AI writes and formats a
          resume, and you can preview it and download it as PDF or DOCX.
        </p>
      </section>

      <section className="space-y-2">
        <h2>4. AI-generated content: please read</h2>
        <ul>
          <li>
            Resumes are generated with artificial intelligence and may contain mistakes, omissions
            or awkward wording.
          </li>
          <li>You must read and correct your resume before you use or send it.</li>
          <li>
            We do not guarantee that a resume will pass any applicant tracking system (ATS), get you
            interviews, or get you a job. Employers and ATS software differ and we do not control
            them.
          </li>
          <li>
            You are responsible for the accuracy and truthfulness of what you submit and what you
            send to employers.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>5. Your account</h2>
        <p>
          You can use the Service as a guest with limits. Downloading and buying credits need a
          Google account. Keep your login secure. You are responsible for activity on your account.
          Tell us at once if you think it has been misused.
        </p>
      </section>

      <section className="space-y-2">
        <h2>6. Credits, prices and payments</h2>
        <ul>
          <li>
            Some actions (for example generating or tailoring a resume with AI) use credits. The
            credit cost of each action and the price of each credit pack are shown in the app before
            you pay.
          </li>
          <li>Prices are in Indian rupees and include applicable taxes unless stated otherwise.</li>
          <li>
            Credits have no cash value, cannot be transferred, and are valid for{' '}
            {LEGAL_CONFIG.creditValidityPeriod} from purchase.
          </li>
          <li>
            Credits are used when an AI action starts. If the action fails because of a technical
            problem, the credits are returned automatically.
          </li>
          <li>
            Payments are processed by Razorpay. We do not see or store your card or UPI details.
          </li>
          <li>Refunds are covered by our Refund and Cancellation Policy.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>7. Your content and our licence</h2>
        <ul>
          <li>You own the information you enter and the resumes created for you.</li>
          <li>
            You give us a limited licence to store, process and display that content, and to send it
            to our service providers (including our AI provider), only to run the Service for you.
          </li>
          <li>We do not sell your content. {LEGAL_CONFIG.aiTrainingConfirmation}</li>
          <li>
            You can delete your resumes or your whole account at any time (see Privacy Policy).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>8. Acceptable use</h2>
        <p>
          You agree not to: submit false qualifications or impersonate anyone; break any law; upload
          malware or harmful content; try to bypass limits, credits, rate limits or security;
          scrape, copy or resell the Service; use bots; overload our systems; or try to extract our
          AI instructions or code.
        </p>
      </section>

      <section className="space-y-2">
        <h2>9. Our intellectual property</h2>
        <p>
          The software, templates, design, logo and brand (FirstCV, Awatus) belong to us. You may
          use the resumes you create for your own job applications. You may not copy or redistribute
          our templates as templates.
        </p>
      </section>

      <section className="space-y-2">
        <h2>10. Third-party services</h2>
        <p>
          The Service relies on third parties such as Google (login and AI), Supabase (database and
          login), Razorpay (payments) and our hosting provider. Their own terms apply to their
          services. We are not responsible for their outages or actions.
        </p>
      </section>

      <section className="space-y-2">
        <h2>11. Privacy and cookies</h2>
        <p>
          Our Privacy Policy explains what data we collect (including cookies, IP address and device
          information) and why. It forms part of these Terms.
        </p>
      </section>

      <section className="space-y-2">
        <h2>12. Availability and changes</h2>
        <p>
          We try to keep the Service running but do not promise it will be uninterrupted or
          error-free. We may change, pause or stop features. If we stop the Service entirely, we
          will give notice and {LEGAL_CONFIG.shutdownRefundNotice}.
        </p>
      </section>

      <section className="space-y-2">
        <h2>13. Suspension and termination</h2>
        <p>
          We may suspend or end your access if you break these Terms, abuse the Service or create
          risk for others. You may stop using the Service and delete your account at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2>14. Disclaimers</h2>
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent
          allowed by law, we disclaim all warranties, including fitness for a particular purpose and
          any promise of results.
        </p>
      </section>

      <section className="space-y-2">
        <h2>15. Limits on our liability</h2>
        <p>
          To the maximum extent allowed by law, we are not liable for indirect, incidental or
          consequential losses (including lost job opportunities, lost income or reputation). Our
          total liability for any claim is limited to the amount you paid us in the 12 months before
          the claim, or ₹{LEGAL_CONFIG.liabilityCapDefaultInr} if you paid nothing. Nothing in
          these Terms limits any liability that cannot be limited by law.{' '}
          {LEGAL_CONFIG.lawyerConfirmLiabilityNote}
        </p>
      </section>

      <section className="space-y-2">
        <h2>16. Indemnity</h2>
        <p>
          You agree to cover reasonable losses we suffer because of content you submit that is false
          or unlawful, or because you break these Terms.
        </p>
      </section>

      <section className="space-y-2">
        <h2>17. Governing law and disputes</h2>
        <p>
          These Terms are governed by the laws of India. Please email us first so we can try to
          resolve a problem informally. Courts at {LEGAL_CONFIG.governingLawCity}, India have
          jurisdiction, subject to any rights you have as a consumer under law.
        </p>
      </section>

      <section className="space-y-2">
        <h2>18. Grievance officer</h2>
        <p>
          Name: {LEGAL_CONFIG.grievanceOfficerName}. Email:{' '}
          <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" />. We will
          acknowledge complaints within {LEGAL_CONFIG.grievanceAckTimeline} and aim to resolve them
          within {LEGAL_CONFIG.grievanceResolveTimeline}. {LEGAL_CONFIG.lawyerConfirmGrievanceNote}
        </p>
      </section>

      <section className="space-y-2">
        <h2>19. Changes to these Terms</h2>
        <p>
          We may update these Terms. We will post the new version with a new date and, for important
          changes, tell you in the app or by email. Continuing to use the Service means you accept
          the update.
        </p>
      </section>

      <section className="space-y-2">
        <h2>20. General</h2>
        <p>
          If part of these Terms is found unenforceable, the rest still applies. Failing to enforce
          a right is not a waiver. These Terms and the Privacy Policy are the whole agreement
          between you and us about the Service.
        </p>
      </section>
    </LegalPageShell>
  );
}
