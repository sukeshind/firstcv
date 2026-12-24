/**
 * Strict HTTP security headers applied by middleware.
 * Zero third-party origins allowed unless the user explicitly accepts optional analytics.
 */

export function buildContentSecurityPolicy(analyticsAllowed = false): string {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'", // Required by React/Next.js hydration bootstrap scripts
    ...(analyticsAllowed ? ['https://static.cloudflareinsights.com'] : []),
  ].join(' ');

  const connectSrc = [
    "'self'",
    'data:',
    'blob:',
    ...(analyticsAllowed ? ['https://cloudflareinsights.com'] : []),
  ].join(' ');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "worker-src 'self' blob:",
    `connect-src ${connectSrc}`,
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export function getSecurityHeaders(options?: { isApi?: boolean; isHttps?: boolean }): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Security-Policy': buildContentSecurityPolicy(false),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
  };

  if (options?.isHttps) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
  }
  if (options?.isApi) {
    headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, private';
    headers['Pragma'] = 'no-cache';
  }
  return headers;
}
