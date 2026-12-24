/**
 * Brand, contact, and approved open-source copy constants.
 * Contact email is split into parts so UI links are not trivially scraped from raw HTML.
 */

export const SITE_CONFIG = {
  name: 'FirstCV',
  parentCompany: 'Awatus',
  parentUrl: 'https://awatus.com',
  headline: 'Build your ATS resume in just a minute',
  tagline: 'Open-source ATS resume builder',
  description:
    'Free, open-source, browser-local ATS resume builder for students, freshers, and professionals. No sign-in, no API keys. Export PDF, DOCX, and HTML instantly.',
  contactEmailParts: {
    user: 'sukeshd.me',
    domain: 'gmail.com',
  },
  defaultLocale: 'en-IN',
  defaultCountryCode: '+91',
  cookieConsentKey: 'firstcv_cookie_consent',
  cookieConsentMaxAgeDays: 183,
  themeStorageKey: 'firstcv_theme',
} as const;

export function getContactEmail(): string {
  const { user, domain } = SITE_CONFIG.contactEmailParts;
  return `${user}@${domain}`;
}

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

export const HERO_COPY = {
  eyebrow: 'Free & Open Source · No Sign-In · No API Keys',
  headline: 'Build your ATS resume in just a minute',
  subheadline:
    'Answer 7 simple steps right in your browser. FirstCV cleanly formats your details into single-column ATS-ready templates, checks readiness up to 100/100, and exports PDF, DOCX, and HTML instantly.',
  primaryCta: 'Create Resume',
  secondaryCta: 'How it works',
  honestNote: '100% browser-local. Your data never leaves your device.',
} as const;

export const STEPS_COPY = [
  {
    number: '1',
    title: 'Answer 7 simple steps',
    description:
      'Pick your target role and experience level (school student, fresher, mid-level, or senior), then enter rough details with zero distractions.',
  },
  {
    number: '2',
    title: 'Auto-format & check readiness',
    description:
      'FirstCV cleans grammar punctuation, groups skills, orders sections for your stage, and scores 0–100 on transparent ATS formatting checks.',
  },
  {
    number: '3',
    title: 'Pick a template & download',
    description:
      'Switch between four clean single-column A4 templates, adjust accents, edit inline, and download PDF, DOCX, or HTML instantly with zero login.',
  },
] as const;

export const WHY_FIRSTCV_COPY = [
  {
    title: 'ATS-friendly code',
    description:
      'Single-column semantic HTML, standard headings, selectable text, and zero hidden tables, images, or scripts.',
  },
  {
    title: 'Built for students & freshers',
    description:
      'Dedicated School Student & Fresher modes put Education, Projects, Skills, and Activities first cleanly.',
  },
  {
    title: '100% private & local',
    description:
      'No backend database, no sign-ins, and no third-party APIs. Resumes save only in your browser localStorage.',
  },
  {
    title: 'Works on your phone',
    description:
      'Designed mobile-first with large tap targets, autosave, and smooth responsive A4 preview zoom.',
  },
  {
    title: 'Open source (MIT)',
    description:
      'Free forever to use, study, fork, or deploy with zero environment variables or API keys.',
  },
] as const;

export const HOME_FAQ_ITEMS = [
  {
    question: 'Do I need to sign in or pay?',
    answer:
      'No. FirstCV is 100% free and open source under the MIT License. There are no accounts, no sign-ins, no credits, and no API keys required.',
  },
  {
    question: 'Where is my resume data stored?',
    answer:
      'Strictly inside your own browser using localStorage. Your personal details, education, projects, and downloads never leave your device.',
  },
  {
    question: 'What does the 100/100 ATS score mean?',
    answer:
      'It is a transparent local formatting readiness checklist covering contact completeness, target role, summary, education dates, action-verb bullets, grouped skills, and ATS-safe HTML structure. No website can guarantee third-party ATS rankings, interviews, or jobs.',
  },
  {
    question: 'Can I download PDF, DOCX, and HTML?',
    answer:
      'Yes — all three exports are free and instant with zero login. Save as PDF uses clean A4 @media print output with selectable real text and clickable links.',
  },
  {
    question: 'Can I switch templates or edit after building?',
    answer:
      'Yes. On the result screen you can switch between Corporate Clean, Minimal ATS, Academic / Campus, and Modern Crisp, pick an accent color, and edit text inline anytime.',
  },
] as const;

export const LOADING_STATUS_LINES = [
  'Formatting your details…',
  'Organising skills…',
  'Checking ATS readiness…',
] as const;
