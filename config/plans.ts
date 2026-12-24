/**
 * Single source of truth for FirstCV plans, credits, limits, and credit packs.
 * Edit values here to tune quotas without touching business logic.
 */

export const PLANS_CONFIG = {
  guest: {
    id: 'guest' as const,
    label: 'Guest',
    maxAiGenerations: 1,
    allowPreview: true,
    allowDownload: false,
    allTemplates: true,
  },
  fresher: {
    id: 'fresher' as const,
    label: 'Free for freshers',
    monthlyFreeCredits: 10,
    allowPreview: true,
    allowDownload: true,
    allTemplates: true,
    unlimitedManualBuild: true,
    fairUseDailyAiRuns: 10,
  },
  professional: {
    id: 'professional' as const,
    label: 'Professionals',
    welcomeCreditsOnce: 6,
    allowPreview: true,
    allowDownload: true,
    allTemplates: true,
    unlimitedManualBuild: true,
    fairUseDailyAiRuns: 20,
  },
} as const;

export const CREDIT_COSTS = {
  fullGenerate: 2,
  tailorToJob: 2,
  rewriteSection: 1,
  manualEdit: 0,
  preview: 0,
  exportPdf: 0,
  exportDocx: 0,
} as const;

export type CreditAction = keyof typeof CREDIT_COSTS;

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  priceInr: number;
  description: string;
  badge?: string;
}

/**
 * Credit packs shown as "Coming soon" until PAYMENTS_ENABLED=true.
 * Prices in Indian Rupees (INR), inclusive of applicable taxes per Terms §6.
 */
export const CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: 'starter-12',
    name: 'Starter',
    credits: 12,
    priceInr: 49,
    description: '6 full AI resume generations or tailored runs.',
  },
  {
    id: 'standard-30',
    name: 'Standard',
    credits: 30,
    priceInr: 99,
    description: '15 full AI generations or tailored applications.',
    badge: 'Best value',
  },
  {
    id: 'boost-80',
    name: 'Career Pack',
    credits: 80,
    priceInr: 199,
    description: '40 full AI generations plus room for section rewrites.',
  },
] as const;

export const RATE_LIMIT_CONFIG = {
  /** Loose per-IP daily cap because Indian campuses/hostels share Wi-Fi NAT. */
  aiGenerationsPerIpPerDay: 5,
  /** Cooldown between AI generation requests from the same user. */
  userCooldownSeconds: 10,
  /** Global safety budget across all users per UTC calendar day. */
  globalDailyAiBudgetCap: 500,
  /** Per-email/IP magic-link requests per hour. */
  magicLinkPerIpPerHour: 10,
  /** Retention window for rate_limit_events rows (days). */
  retentionDays: 30,
} as const;

export const INPUT_LIMITS = {
  maxFieldChars: 4_000,
  maxTotalResumeChars: 20_000,
  maxJobDescriptionChars: 6_000,
  maxRequestBodyBytes: 64 * 1024,
  maxJsonDepth: 12,
  aiTimeoutMs: 40_000,
} as const;
