/**
 * Safe URL validation and sanitization used across UI, PDF, and DOCX outputs.
 * Allows ONLY http:, https:, and mailto: schemes; blocks javascript:, data:, vbscript:, etc.
 */

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export function sanitizeHref(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject control characters or whitespace tricks inside schemes.
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  // Relative URLs starting with single slash (not protocol-relative //) are only allowed when explicitly requested by UI callers.
  if (trimmed.startsWith('/')) return null;

  const candidate =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? trimmed
      : trimmed.includes('@') && !trimmed.includes('/')
        ? `mailto:${trimmed}`
        : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    if (parsed.protocol === 'mailto:') {
      if (!parsed.pathname || !parsed.pathname.includes('@')) return null;
      return `mailto:${parsed.pathname}`;
    }
    // Disallow embedded credentials in URLs.
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isSafeHttpOrMailtoUrl(raw: string | undefined | null): boolean {
  return sanitizeHref(raw) !== null;
}

export function isSafeInternalRedirect(
  target: string | undefined | null,
  allowedPrefixes: readonly string[] = ['/dashboard', '/build', '/account', '/pricing', '/'],
): string {
  if (!target) return '/dashboard';
  const trimmed = target.trim();
  // Must start with a single "/" and never "//" or "/\" (open-redirect bypasses).
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/dashboard';
  }
  if (/[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return '/dashboard';
  }
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return '/dashboard';
    const pathname = parsed.pathname;
    const allowed = allowedPrefixes.some((prefix) =>
      prefix === '/' ? pathname === '/' : pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
    if (!allowed) return '/dashboard';
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return '/dashboard';
  }
}

export function displayCleanUrl(raw: string | undefined | null): string {
  const safe = sanitizeHref(raw);
  if (!safe) return '';
  if (safe.startsWith('mailto:')) return safe.slice('mailto:'.length);
  return safe.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}
