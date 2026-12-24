/**
 * End-to-end Playwright verification + Axe accessibility audit + screenshots + video recording.
 * Runs against the local preview server at http://127.0.0.1:4173.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = (process.argv[2] || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const ARTIFACT_DIR =
  process.argv[3] || path.join(process.cwd(), 'artifacts-e2e');
const SHOT_DIR = path.join(ARTIFACT_DIR, 'screenshots');
const VIDEO_DIR = path.join(ARTIFACT_DIR, 'videos');

fs.mkdirSync(SHOT_DIR, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });

const results = [];
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const launchOptions = fs.existsSync(chromePath)
  ? { headless: true, executablePath: chromePath }
  : { headless: true };

const browser = await chromium.launch(launchOptions);

try {
  // ===== DESKTOP 1440x900 =====
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('/api/')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Home page + cookie banner + no pre-consent analytics
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const hasAnalyticsScriptBeforeConsent = await page.evaluate(() =>
    Boolean(document.getElementById('cf-web-analytics') || document.querySelector('script[src*="cloudflareinsights"]')),
  );
  record('No analytics script loaded before consent', !hasAnalyticsScriptBeforeConsent);

  const bannerVisible = await page.getByText('Accept & Continue').isVisible();
  record('Cookie banner visible on first visit', bannerVisible);

  const homeOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  record('Desktop Home has no horizontal overflow', homeOverflow);

  await page.screenshot({ path: path.join(SHOT_DIR, 'home-desktop-dark.png'), fullPage: false });

  // Axe audit on Home (Dark)
  const axeHome = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  const criticalHome = axeHome.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  record(
    'Axe accessibility audit Home (Dark)',
    criticalHome.length === 0,
    criticalHome.map((v) => `${v.id}(${v.impact}): ${v.nodes.length}`).join(', '),
  );

  // Switch to Light theme
  await page.getByRole('button', { name: 'Light theme' }).click();
  await page.waitForTimeout(300);
  const themeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  record('Theme toggle switches to light mode', themeAttr === 'light', String(themeAttr));
  await page.screenshot({ path: path.join(SHOT_DIR, 'home-desktop-light.png'), fullPage: false });

  // Axe audit on Home (Light)
  const axeHomeLight = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  const criticalLight = axeHomeLight.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  record(
    'Axe accessibility audit Home (Light)',
    criticalLight.length === 0,
    criticalLight.map((v) => `${v.id}(${v.impact}): ${v.nodes.length}`).join(', '),
  );

  // Back to Dark & accept Essential only
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await page.getByRole('button', { name: 'Essential only' }).click();
  await page.waitForTimeout(250);
  record(
    'Cookie banner dismisses after Essential only',
    !(await page.getByText('Accept & Continue').isVisible()),
  );

  // Scroll to Templates showcase & wait for real PDF thumbnails
  await page.getByText('Live previews rendered from real PDFs').scrollIntoViewIfNeeded();
  await page.waitForTimeout(4500);
  await page.screenshot({ path: path.join(SHOT_DIR, 'home-desktop-templates.png'), fullPage: false });

  // Scroll to FAQ & expand one item + footer
  await page.getByRole('button', { name: 'Do you guarantee interviews?' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Do you guarantee interviews?' }).click();
  await page.waitForTimeout(250);
  record(
    'FAQ honest no-guarantee answer visible',
    await page.getByText('never promise interviews, jobs, or guaranteed ATS scores').isVisible(),
  );
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOT_DIR, 'home-desktop-footer.png'), fullPage: false });

  // 2. Templates page
  await page.goto(`${BASE_URL}/templates`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(SHOT_DIR, 'templates-desktop.png'), fullPage: false });
  await page.getByRole('button', { name: 'Max Compatibility' }).click();
  await page.waitForTimeout(250);
  record('Templates filter shows Prime ATS', await page.getByRole('heading', { name: 'Prime ATS' }).isVisible());

  const axeTpl = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const criticalTpl = axeTpl.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  record(
    'Axe accessibility audit Templates',
    criticalTpl.length === 0,
    criticalTpl.map((v) => `${v.id}(${v.impact})`).join(', '),
  );

  // 3. Pricing page
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  record('Pricing displays ₹0 fresher plan', await page.getByText('₹0').isVisible());
  await page.screenshot({ path: path.join(SHOT_DIR, 'pricing-desktop.png'), fullPage: false });
  const axePrice = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const criticalPrice = axePrice.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  record(
    'Axe accessibility audit Pricing',
    criticalPrice.length === 0,
    criticalPrice.map((v) => `${v.id}(${v.impact})`).join(', '),
  );

  // 4. Legal pages check
  for (const legalPath of ['/terms', '/privacy', '/refund', '/contact', '/about']) {
    const res = await page.goto(`${BASE_URL}${legalPath}`, { waitUntil: 'networkidle' });
    record(`Legal/Info route ${legalPath} loads 200`, res?.status() === 200);
  }

  // 5. Full Builder -> Review -> Loading -> Result -> Guest Download Gate -> Sign-in
  await page.goto(`${BASE_URL}/build`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.fill('#f-fullName', 'Ananya Rao');
  await page.fill('#f-email', 'ananya.rao@example.com');
  await page.fill('#f-phone', '9876543210');
  await page.fill('#f-city', 'Bengaluru');
  await page.selectOption('#f-state', 'Karnataka');

  await page.getByRole('button', { name: /Next: Summary/i }).click();
  await page.getByRole('button', { name: /Software \/ CS fresher/i }).click();

  await page.getByRole('button', { name: /Next: Education/i }).click();
  await page.getByRole('button', { name: 'Add education' }).click();
  await page.getByPlaceholder('College or university name').fill('Sample Institute of Technology');
  await page.getByPlaceholder('e.g. B.E., B.Tech, BCA, B.Com').fill('B.E.');
  await page.getByPlaceholder('e.g. Computer Science').fill('Computer Science');
  await page.getByPlaceholder('Aug 2022').fill('Aug 2022');
  await page.getByPlaceholder('Expected May 2026').fill('May 2026');
  await page.getByPlaceholder('e.g. 8.4 CGPA or 86%').fill('8.4 CGPA');

  await page.getByRole('button', { name: /Next: Projects/i }).click();
  await page.getByRole('button', { name: 'Add project' }).click();
  await page.getByPlaceholder('e.g. Campus Study Notes Hub').fill('Campus Notes Hub');
  await page.getByPlaceholder('React, TypeScript, PostgreSQL').fill('React, SQL');
  await page.getByPlaceholder(/Built a searchable portal/).fill('Built a searchable portal for organising semester lecture notes.');

  // Wait for debounced live PDF preview canvas to draw
  await page.waitForTimeout(1600);
  const hasPreviewCanvas = await page.evaluate(() => document.querySelectorAll('canvas').length > 0);
  record('Builder live PDF preview renders canvas', hasPreviewCanvas);
  await page.screenshot({ path: path.join(SHOT_DIR, 'builder-desktop.png'), fullPage: false });

  // Go to Review
  await page.getByRole('button', { name: 'Review & Generate' }).click();
  await page.waitForURL('**/build/review');
  await page.waitForTimeout(400);

  const truthBox = page.locator('#consent-truth');
  const termsBox = page.locator('#consent-terms');
  const genBtn = page.getByRole('button', { name: 'Generate Resume' });

  record('Review checkboxes start unticked', !(await truthBox.isChecked()) && !(await termsBox.isChecked()));
  record('Generate button disabled initially', await genBtn.isDisabled());
  await page.screenshot({ path: path.join(SHOT_DIR, 'review-desktop.png'), fullPage: false });

  await truthBox.check();
  record('Generate stays disabled with only 1 checkbox ticked', await genBtn.isDisabled());
  await termsBox.check();
  record('Generate enabled when both checkboxes ticked', !(await genBtn.isDisabled()));

  // Wait for navigation & capture centered orange shimmer loader
  await genBtn.click();
  await page.waitForTimeout(900);
  const shimmerVisible = await page.getByText(/Reading your details|Choosing strong action words|Checking ATS-friendly format/).isVisible();
  record('Shimmer orange loading animation visible', shimmerVisible);
  await page.screenshot({ path: path.join(SHOT_DIR, 'loading-shimmer.png'), fullPage: false });

  // Wait for Result page
  await page.waitForURL('**/build/result/**', { timeout: 15000 });
  await page.waitForTimeout(1500);
  record('Result page shows honest AI notice', await page.getByText(/AI can make mistakes/i).isVisible());
  await page.screenshot({ path: path.join(SHOT_DIR, 'result-desktop.png'), fullPage: false });

  // Zoom test
  const zoomBefore = await page.locator('span.tabular-nums').first().textContent();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.waitForTimeout(300);
  const zoomAfter = await page.locator('span.tabular-nums').first().textContent();
  record('Preview zoom in increases percentage', zoomBefore !== zoomAfter, `${zoomBefore} -> ${zoomAfter}`);

  // Guest download gate
  await page.getByRole('button', { name: 'Download' }).first().click();
  await page.waitForTimeout(400);
  const modalVisible = await page.getByText('Save & download your resume').isVisible();
  record('Download opens sign-in modal for guest', modalVisible);
  await page.screenshot({ path: path.join(SHOT_DIR, 'signin-modal-guest-gate.png'), fullPage: false });

  // Complete mock Google sign-in & onboarding
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.waitForTimeout(400);
  if (await page.getByText('Fresher (0 to 1 year)').isVisible()) {
    await page.getByText('Fresher (0 to 1 year)').click();
    await page.waitForTimeout(600);
  }
  record('Signed-in header shows 10 credits', await page.getByText('10 credits').isVisible());

  // Guest one-generation limit check in a fresh browser context
  const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const gp = await guestCtx.newPage();
  await gp.goto(`${BASE_URL}/build`, { waitUntil: 'networkidle' });
  await gp.fill('#f-fullName', 'Test Guest');
  await gp.fill('#f-email', 'guest@example.com');
  await gp.getByRole('button', { name: /Review & Generate/i }).click();
  await gp.waitForURL('**/build/review');
  await gp.locator('#consent-truth').check();
  await gp.locator('#consent-terms').check();
  await gp.getByRole('button', { name: 'Generate Resume' }).click();
  await gp.waitForURL('**/build/result/**', { timeout: 15000 });
  await gp.goto(`${BASE_URL}/build/review`, { waitUntil: 'networkidle' });
  await gp.locator('#consent-truth').check();
  await gp.locator('#consent-terms').check();
  await gp.getByRole('button', { name: 'Generate Resume' }).click();
  await gp.waitForTimeout(600);
  const guestBlocked = await gp.getByText(/used your free resume as a guest/i).isVisible();
  record('Guest second generation blocked cleanly', guestBlocked);
  await guestCtx.close();

  await context.close();

  // ===== MOBILE 390x844 =====
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mp = await mobileCtx.newPage();
  await mp.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await mp.waitForTimeout(800);
  const mobileOverflow = await mp.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  record('Mobile 390x844 Home has no horizontal overflow', mobileOverflow);
  await mp.screenshot({ path: path.join(SHOT_DIR, 'home-mobile-dark.png'), fullPage: false });

  await mp.getByRole('button', { name: 'Essential only' }).click();
  await mp.goto(`${BASE_URL}/build`, { waitUntil: 'networkidle' });
  await mp.waitForTimeout(600);
  await mp.screenshot({ path: path.join(SHOT_DIR, 'builder-mobile.png'), fullPage: false });

  await mp.getByRole('button', { name: 'Preview', exact: true }).click();
  await mp.waitForTimeout(1600);
  await mp.screenshot({ path: path.join(SHOT_DIR, 'builder-mobile-preview.png'), fullPage: false });
  await mobileCtx.close();

  // ===== RESPONSIVE OVERFLOW CHECKS: 360x800 & 768x1024 =====
  for (const vp of [
    { width: 360, height: 800 },
    { width: 768, height: 1024 },
  ]) {
    const rCtx = await browser.newContext({ viewport: vp });
    const rp = await rCtx.newPage();
    await rp.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const ok = await rp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    record(`Responsive overflow check Home ${vp.width}x${vp.height}`, ok);
    await rCtx.close();
  }
} finally {
  await browser.close();
}

console.log('\n=== SUMMARY ===');
console.log(`Console errors: ${consoleErrors.length}`);
if (consoleErrors.length > 0) console.log(consoleErrors.join('\n'));
console.log(`Page errors: ${pageErrors.length}`);
if (pageErrors.length > 0) console.log(pageErrors.join('\n'));
console.log(`Failed non-API requests: ${failedRequests.length}`);
if (failedRequests.length > 0) console.log(failedRequests.join('\n'));

const failed = results.filter((r) => !r.ok);
console.log(`Checks: ${results.length - failed.length}/${results.length} passed`);
fs.writeFileSync(
  path.join(ARTIFACT_DIR, 'e2e-summary.json'),
  JSON.stringify({ results, consoleErrors, pageErrors, failedRequests }, null, 2),
);
if (failed.length > 0 || pageErrors.length > 0) {
  process.exit(1);
}
