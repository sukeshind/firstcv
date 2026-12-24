/**
 * Automated HTTP Security Headers & API Abuse Probe (`node scripts/verify-headers.mjs <BASE_URL>`)
 * Tests only the specified local or own deployed FirstCV URL (non-destructive).
 */
const baseUrl = (process.argv[2] || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const failures = [];

function check(label, cond, detail = '') {
  if (cond) {
    console.log(`  PASS  ${label}`);
  } else {
    console.error(`  FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
    failures.push(`${label}${detail ? ` (${detail})` : ''}`);
  }
}

console.log(`[verify-headers] Target: ${baseUrl}`);

// 1. HTML page security headers
const homeRes = await fetch(`${baseUrl}/`);
check('GET / returns 200', homeRes.status === 200, `got ${homeRes.status}`);
const csp = homeRes.headers.get('content-security-policy') || '';
check('CSP present', csp.length > 0);
check("CSP excludes 'unsafe-eval'", !csp.includes("'unsafe-eval'"), csp);
check("CSP includes frame-ancestors 'none'", csp.includes("frame-ancestors 'none'"), csp);
check('X-Content-Type-Options: nosniff', homeRes.headers.get('x-content-type-options') === 'nosniff');
check('Referrer-Policy set', homeRes.headers.get('referrer-policy') === 'strict-origin-when-cross-origin');
check('Permissions-Policy set', Boolean(homeRes.headers.get('permissions-policy')));
check('COOP set', homeRes.headers.get('cross-origin-opener-policy') === 'same-origin');
check('CORP set', homeRes.headers.get('cross-origin-resource-policy') === 'same-origin');
check('X-Frame-Options: DENY', homeRes.headers.get('x-frame-options') === 'DENY');
if (baseUrl.startsWith('https://')) {
  check('HSTS enabled on HTTPS', Boolean(homeRes.headers.get('strict-transport-security')));
}

// 2. security.txt check
const secTxtRes = await fetch(`${baseUrl}/.well-known/security.txt`);
check('GET /.well-known/security.txt returns 200', secTxtRes.status === 200, `got ${secTxtRes.status}`);
const secTxt = await secTxtRes.text();
check('security.txt contains sukeshd.me@gmail.com', secTxt.includes('sukeshd.me@gmail.com'));

// 3. API Cache-Control: no-store & CSRF checks
const creditsRes = await fetch(`${baseUrl}/api/credits/summary`);
check(
  'API Cache-Control contains no-store',
  (creditsRes.headers.get('cache-control') || '').includes('no-store'),
  creditsRes.headers.get('cache-control') || '',
);

const crossOriginRes = await fetch(`${baseUrl}/api/generate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Origin: 'https://evil-attacker.example',
  },
  body: JSON.stringify({}),
});
check('Cross-origin POST /api/generate rejected (403)', crossOriginRes.status === 403, `got ${crossOriginRes.status}`);

// 4. Wrong Content-Type
const wrongTypeRes = await fetch(`${baseUrl}/api/generate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'text/plain',
    Origin: baseUrl,
  },
  body: 'hello',
});
check('Wrong Content-Type rejected (415)', wrongTypeRes.status === 415, `got ${wrongTypeRes.status}`);

// 5. Oversized JSON payload (>64 KB)
const bigRes = await fetch(`${baseUrl}/api/generate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Origin: baseUrl,
  },
  body: JSON.stringify({ pad: 'a'.repeat(70_000) }),
});
check('Oversized JSON rejected (413)', bigRes.status === 413, `got ${bigRes.status}`);

// 6. Deeply nested JSON
let deep = { x: 1 };
for (let i = 0; i < 16; i++) deep = { n: deep };
const deepRes = await fetch(`${baseUrl}/api/generate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Origin: baseUrl,
  },
  body: JSON.stringify(deep),
});
check('Deeply nested JSON rejected (400)', deepRes.status === 400, `got ${deepRes.status}`);

// 7. Disabled payments routes
const payOrderRes = await fetch(`${baseUrl}/api/payments/create-order`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: baseUrl },
  body: JSON.stringify({ packId: 'starter-12' }),
});
check('Disabled payments create-order returns 503', payOrderRes.status === 503, `got ${payOrderRes.status}`);

const payWebhookRes = await fetch(`${baseUrl}/api/payments/webhook`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ event: 'payment.captured' }),
});
check('Disabled payments webhook returns 503', payWebhookRes.status === 503, `got ${payWebhookRes.status}`);

// 8. Open redirect protection on /auth/callback
const cbRes = await fetch(`${baseUrl}/auth/callback?next=https://evil.example`, {
  redirect: 'manual',
});
const loc = cbRes.headers.get('location') || '';
check(
  'Auth callback blocks external redirect',
  !loc.includes('evil.example'),
  loc,
);

// 9. Method check (GET /api/generate -> 405)
const methodRes = await fetch(`${baseUrl}/api/generate`, { method: 'GET' });
check('GET /api/generate rejected (405)', methodRes.status === 405, `got ${methodRes.status}`);

// 10. No raw email mailto in unhydrated SSR HTML
const homeHtml = await homeRes.text();
check('Raw HTML excludes plain mailto:sukeshd.me@gmail.com', !homeHtml.includes('mailto:sukeshd.me@gmail.com'));

if (failures.length > 0) {
  console.error(`\n[verify-headers] FAILED ${failures.length} check(s).`);
  process.exit(1);
}
console.log('\n[verify-headers] ALL CHECKS PASSED.');
