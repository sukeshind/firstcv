/**
 * Legal operator details and policy metadata sourced verbatim from
 * `docs/firstcv-legal-drafts.md` (v0.1).
 *
 * DO NOT fabricate values for bracketed placeholders (`[...]`).
 * In development, readable placeholders render directly so the draft is clear.
 * In production builds, `scripts/check-legal-placeholders.mjs` fails the build
 * while any bracketed placeholder remains unresolved.
 */

export const LEGAL_POLICY_VERSION = '0.1-draft';

export interface LegalConfig {
  termsLastUpdated: string;
  privacyLastUpdated: string;
  refundLastUpdated: string;
  legalOperatorName: string;
  legalAddress: string;
  governingLawCity: string;
  grievanceOfficerName: string;
  grievanceAckTimeline: string;
  grievanceResolveTimeline: string;
  contactReplyTimeline: string;
  dataRightsResponseTimeline: string;
  creditValidityPeriod: string;
  shutdownRefundNotice: string;
  aiTrainingConfirmation: string;
  liabilityCapDefaultInr: string;
  lawyerConfirmLiabilityNote: string;
  lawyerConfirmGrievanceNote: string;
  uploadedFilesRetention: string;
  securityLogsRetention: string;
  consentRecordsRetention: string;
  hostingProvider: string;
  emailProvider: string;
  analyticsProvider: string;
  duplicatePaymentRefundDays: string;
  bankRefundWorkingDays: string;
  subscriptionNote: string;
}

export const LEGAL_CONFIG: LegalConfig = {
  termsLastUpdated: '[date]',
  privacyLastUpdated: '[date]',
  refundLastUpdated: '[date]',
  legalOperatorName:
    '[legal name of operator, for example "Sukesh D, sole proprietor, trading as Awatus"]',
  legalAddress: '[address]',
  governingLawCity: '[city]',
  grievanceOfficerName: '[Sukesh D]',
  grievanceAckTimeline: '[48 hours]',
  grievanceResolveTimeline: '[15 days]',
  contactReplyTimeline: '[2 working days]',
  dataRightsResponseTimeline: '[30 days]',
  creditValidityPeriod: '[12 months]',
  shutdownRefundNotice: '[refund unused paid credits]',
  aiTrainingConfirmation:
    '[Confirm before publishing: we do not use your content to train AI models, based on the terms of the paid AI plan we use.]',
  liabilityCapDefaultInr: '[1,000]',
  lawyerConfirmLiabilityNote: '[Lawyer to confirm.]',
  lawyerConfirmGrievanceNote:
    '[Lawyer to confirm the timelines the law requires for your kind of business.]',
  uploadedFilesRetention: '[within 24 hours]',
  securityLogsRetention: '[30 days]',
  consentRecordsRetention: '[for as long as your account exists plus 3 years]',
  hostingProvider: '[Vercel]',
  emailProvider: '[name]',
  analyticsProvider: '[name]',
  duplicatePaymentRefundDays: '[7]',
  bankRefundWorkingDays: '[5 to 7]',
  subscriptionNote: '[Update this if you add subscriptions.]',
};

const PLACEHOLDER_PATTERN = /\[[^\]]+\]/;

export interface UnresolvedPlaceholder {
  field: keyof LegalConfig;
  value: string;
}

export function getUnresolvedLegalPlaceholders(
  config: LegalConfig = LEGAL_CONFIG,
): UnresolvedPlaceholder[] {
  const unresolved: UnresolvedPlaceholder[] = [];
  for (const [key, value] of Object.entries(config) as Array<[keyof LegalConfig, string]>) {
    if (PLACEHOLDER_PATTERN.test(value)) {
      unresolved.push({ field: key, value });
    }
  }
  return unresolved;
}

export function hasUnresolvedLegalPlaceholders(): boolean {
  return getUnresolvedLegalPlaceholders().length > 0;
}

/**
 * Verbatim short UI texts from `docs/firstcv-legal-drafts.md` Section E.
 */
export const LEGAL_APP_COPY = {
  reviewCheckboxes: {
    accuracy: 'I have checked my details and they are true and about me.',
    termsAndAge:
      'I am 18 or older, and I agree to the Terms & Conditions and the Privacy Policy.',
    aiProviderNote:
      "Your details will be sent to our AI provider (Google Gemini) to write your resume. We don't sell your data.",
  },
  aiResultNotice:
    "AI can make mistakes. Please read every line and fix anything that is wrong before you apply. We can't guarantee ATS results or interviews.",
  cookieBanner: {
    summary:
      'We use essential cookies to keep you signed in and stop abuse. Want to help us improve FirstCV with anonymous analytics?',
    acceptPrimary: 'Accept & Continue',
    essentialOnly: 'Essential only',
    manage: 'Manage',
    draftNote: 'Details in our Privacy Policy.',
  },
  guestLimitMessage:
    "You've used your free resume as a guest. Sign in with Google to keep it, download it and get free credits.",
} as const;
