import { sanitizeHref } from '@/lib/validation/url';

/**
 * Defense-in-depth sanitizer for AI-generated self-contained HTML + CSS resumes.
 *
 * Server (Cloudflare Workers, no DOM): `sanitizeResumeHtml()` strips dangerous tags,
 * external loads (`@import`, `url(...)`, `<link>`, `<img>`, `<svg>`), inline `on*`
 * event handlers, CSS expressions, and any non-`http:`/`https:`/`mailto:` hrefs.
 *
 * Client (Browser): `sanitizeResumeHtmlClient()` additionally runs DOMPurify over
 * the full document before passing it to `<iframe srcDoc={...} sandbox="allow-same-origin" />`
 * (never `allow-scripts`, never raw HTML injection into the parent DOM).
 */

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function sanitizeCss(rawCss: string): string {
  // Remove comments to prevent obfuscated url()/expression() bypasses.
  let css = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');
  // Prevent closing </style> breakouts.
  css = css.replace(/[<>]/g, '');
  // Drop @import and @font-face rules completely (no external fetches/fonts).
  css = css.replace(/@import\b[^;]*;?/gi, '');
  css = css.replace(/@font-face\s*\{[^}]*\}/gi, '');
  // Drop dangerous CSS declarations / functions line-by-line or token-by-token.
  css = css.replace(/url\s*\([^)]*\)/gi, 'none');
  css = css.replace(/expression\s*\([^)]*\)/gi, 'none');
  css = css.replace(/(?:javascript|vbscript|data)\s*:/gi, '');
  css = css.replace(/behavior\s*:[^;}]*/gi, '');
  css = css.replace(/-moz-binding\s*:[^;}]*/gi, '');
  css = css.replace(/@charset\b[^;]*;?/gi, '');
  return css;
}

function sanitizeAttributeList(tagName: string, rawAttrs: string): string {
  if (!rawAttrs.trim()) return '';
  const kept: string[] = [];
  let isExternalLink = false;
  let hasHref = false;

  // Match key="value", key='value', or key=unquoted
  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const attrName = (match[1] ?? '').toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';

    // Strictly drop inline event handlers and dangerous attributes.
    if (
      attrName.startsWith('on') ||
      attrName === 'srcdoc' ||
      attrName === 'formaction' ||
      attrName === 'action' ||
      attrName === 'xlink:href' ||
      attrName === 'src' ||
      attrName === 'background' ||
      attrName === 'dynsrc' ||
      attrName === 'lowsrc'
    ) {
      continue;
    }

    if (tagName === 'meta' && attrName === 'http-equiv') {
      return ' data-blocked-meta="1"';
    }

    if (attrName === 'href') {
      if (tagName !== 'a') continue;
      const safe = sanitizeHref(rawVal);
      if (!safe) continue;
      hasHref = true;
      if (safe.startsWith('http://') || safe.startsWith('https://')) {
        isExternalLink = true;
      }
      kept.push(`href="${escapeHtml(safe)}"`);
      continue;
    }

    if (attrName === 'style') {
      const cleanedStyle = sanitizeCss(rawVal).replaceAll('"', "'");
      if (cleanedStyle.trim()) {
        kept.push(`style="${escapeHtml(cleanedStyle)}"`);
      }
      continue;
    }

    if (
      attrName === 'class' ||
      attrName === 'id' ||
      attrName === 'lang' ||
      attrName === 'dir' ||
      attrName === 'charset' ||
      attrName === 'name' ||
      attrName === 'content' ||
      attrName === 'role' ||
      attrName.startsWith('aria-')
    ) {
      kept.push(`${attrName}="${escapeHtml(rawVal)}"`);
    }
  }

  if (tagName === 'a' && hasHref && isExternalLink) {
    kept.push('target="_blank"', 'rel="noopener noreferrer"');
  }

  return kept.length > 0 ? ` ${kept.join(' ')}` : '';
}

export function sanitizeResumeHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  // Remove control chars except tab/newline/CR and strip HTML comments.
  let html = rawHtml
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Extract & sanitize <style> blocks into placeholders so tag stripping doesn't mangle CSS text.
  const styleBlocks: string[] = [];
  html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_full, css: string) => {
    const idx = styleBlocks.length;
    styleBlocks.push(`<style>${sanitizeCss(css)}</style>`);
    return `__FIRSTCV_STYLE_${idx}__`;
  });

  // Remove blocked paired tags and their entire contents (literal patterns for static analysis).
  const blockedPairedRegexes: readonly RegExp[] = [
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    /<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi,
    /<frame\b[^>]*>[\s\S]*?<\/frame>/gi,
    /<frameset\b[^>]*>[\s\S]*?<\/frameset>/gi,
    /<object\b[^>]*>[\s\S]*?<\/object>/gi,
    /<embed\b[^>]*>[\s\S]*?<\/embed>/gi,
    /<applet\b[^>]*>[\s\S]*?<\/applet>/gi,
    /<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi,
    /<template\b[^>]*>[\s\S]*?<\/template>/gi,
    /<svg\b[^>]*>[\s\S]*?<\/svg>/gi,
    /<math\b[^>]*>[\s\S]*?<\/math>/gi,
    /<form\b[^>]*>[\s\S]*?<\/form>/gi,
    /<select\b[^>]*>[\s\S]*?<\/select>/gi,
    /<textarea\b[^>]*>[\s\S]*?<\/textarea>/gi,
    /<button\b[^>]*>[\s\S]*?<\/button>/gi,
    /<video\b[^>]*>[\s\S]*?<\/video>/gi,
    /<audio\b[^>]*>[\s\S]*?<\/audio>/gi,
    /<canvas\b[^>]*>[\s\S]*?<\/canvas>/gi,
    /<\/?(?:script|iframe|frame|frameset|object|embed|applet|noscript|template|svg|math|form|select|textarea|button|video|audio|canvas)\b[^>]*>/gi,
  ];
  for (const re of blockedPairedRegexes) {
    html = html.replace(re, '');
  }

  // Remove blocked void/external-resource tags.
  html = html.replace(/<(?:img|input|base|link|source|track|param)\b[^>]*>/gi, '');

  // Remove http-equiv meta tags (e.g. meta refresh).
  html = html.replace(/<meta\b[^>]*http-equiv[^>]*>/gi, '');

  // Sanitize attributes on remaining tags.
  html = html.replace(/<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (_full, name: string, attrs: string) => {
    const tag = name.toLowerCase();
    const safeAttrs = sanitizeAttributeList(tag, attrs);
    if (safeAttrs.includes('data-blocked-meta="1"')) return '';
    return `<${tag}${safeAttrs}>`;
  });

  // Restore sanitized <style> blocks.
  for (let i = 0; i < styleBlocks.length; i++) {
    html = html.replace(`__FIRSTCV_STYLE_${i}__`, styleBlocks[i]!);
  }

  return html.trim();
}

export function containsTableLayout(html: string): boolean {
  return /<table\b/i.test(html);
}

export function containsUnsafeMarkup(html: string): boolean {
  return (
    /<script\b/i.test(html) ||
    /<iframe\b/i.test(html) ||
    /<object\b/i.test(html) ||
    /<embed\b/i.test(html) ||
    /<link\b/i.test(html) ||
    /\bon[a-z]+\s*=/i.test(html) ||
    /@import\b/i.test(html) ||
    /javascript\s*:/i.test(html)
  );
}

export function ensureFullA4Document(html: string): string {
  const cleaned = sanitizeResumeHtml(html);
  if (!cleaned) return '';
  if (/<!doctype\s+html/i.test(cleaned) || /<html\b/i.test(cleaned)) {
    return cleaned;
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #ffffff; color: #111115; font-family: system-ui, -apple-system, "Segoe UI", Arial, sans-serif; line-height: 1.42; }
  .resume { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 14mm 16mm; background: #ffffff; }
  @media print { @page { size: A4; margin: 0; } body { margin: 0; } .resume { width: 100%; min-height: auto; padding: 12mm 14mm; } }
</style>
</head>
<body><main class="resume">${cleaned}</main></body>
</html>`;
}
