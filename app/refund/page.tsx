import type { Metadata } from 'next';
import { LEGAL_CONFIG } from '@/config/legal';
import { LegalPageShell } from '@/components/legal/legal-page-shell';
import { SafeEmail } from '@/components/ui/safe-email';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: 'Refund and cancellation terms for FirstCV credit packs.',
};

export default function RefundPage() {
  return (
    <LegalPageShell
      title="Refund and Cancellation Policy"
      lastUpdated={LEGAL_CONFIG.refundLastUpdated}
    >
      <ol className="list-decimal space-y-4 pl-5">
        <li>
          <strong>Credit packs</strong> are digital and, once credits are added to your account,
          are generally non-refundable.
        </li>
        <li>
          <strong>Failed AI actions:</strong> credits are returned to your account automatically if
          an AI action fails because of a technical problem. If this does not happen, email us and
          we will fix it.
        </li>
        <li>
          <strong>Duplicate or wrong payments:</strong> if you were charged twice, or charged but
          did not receive credits, email us with the payment id. We will add the credits or refund
          you within {LEGAL_CONFIG.duplicatePaymentRefundDays} working days.
        </li>
        <li>
          <strong>Service shutdown:</strong> if we permanently end the Service, unused paid credits
          will be refunded.
        </li>
        <li>
          <strong>Legal rights:</strong> this policy does not limit any refund right you have under
          law.
        </li>
        <li>
          <strong>How refunds are paid:</strong> to the original payment method within{' '}
          {LEGAL_CONFIG.bankRefundWorkingDays} working days after approval, depending on your bank.
        </li>
        <li>
          <strong>Cancellation:</strong> we sell credit packs, not subscriptions, so there is
          nothing to cancel. {LEGAL_CONFIG.subscriptionNote}
        </li>
        <li>
          <strong>How to ask:</strong> email{' '}
          <SafeEmail className="underline underline-offset-4 hover:text-[var(--fg)]" /> with your
          account email and payment id.
        </li>
      </ol>
    </LegalPageShell>
  );
}
