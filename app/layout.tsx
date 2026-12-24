import type { Metadata, Viewport } from 'next';
import { getSiteUrl, SITE_CONFIG } from '@/config/site';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { ConsentProvider } from '@/components/providers/consent-provider';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import '@fontsource-variable/inter';
import './globals.css';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.headline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.headline}`,
    description: SITE_CONFIG.description,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'FirstCV' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.headline}`,
    description: SITE_CONFIG.description,
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: '/',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0F' },
    { media: '(prefers-color-scheme: light)', color: '#F5F5F7' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: SITE_CONFIG.parentCompany,
        url: SITE_CONFIG.parentUrl,
        brand: SITE_CONFIG.name,
      },
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: siteUrl,
        description: SITE_CONFIG.description,
        inLanguage: SITE_CONFIG.defaultLocale,
      },
    ],
  };

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </head>
      <body className="flex min-h-svh flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider>
          <ConsentProvider>
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </ConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
