/**
 * Production build gate for unresolved legal placeholders (`[square brackets]`)
 * in `config/legal.ts` and presence of `docs/firstcv-legal-drafts.md`.
 *
 * Set `ALLOW_LEGAL_PLACEHOLDERS=true` ONLY for local mock/staging verification builds.
 * Real production builds fail loudly until every placeholder is replaced and reviewed.
 */
import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const allowPlaceholders = process.env.ALLOW_LEGAL_PLACEHOLDERS === 'true';
const legalDraftPath = path.join(projectRoot, 'docs', 'firstcv-legal-drafts.md');
const legalConfigPath = path.join(projectRoot, 'config', 'legal.ts');

if (!fs.existsSync(legalDraftPath)) {
  console.error('[legal-check] ERROR: docs/firstcv-legal-drafts.md is missing.');
  process.exit(1);
}

const configText = fs.readFileSync(legalConfigPath, 'utf8');
const configMatch = configText.match(/export const LEGAL_CONFIG:\s*LegalConfig\s*=\s*\{([\s\S]*?)\n\};/);
if (!configMatch) {
  console.error('[legal-check] ERROR: Could not parse LEGAL_CONFIG object in config/legal.ts.');
  process.exit(1);
}

const body = configMatch[1];
const placeholderRegex = /(\w+):\s*(?:\n\s*)?(['"`])((?:\\.|(?!\2)[\s\S])*?)\2/g;
const unresolved = [];

for (const match of body.matchAll(placeholderRegex)) {
  const [, field, , value] = match;
  if (/\[[^\]]+\]/.test(value)) {
    unresolved.push({ field, value: value.replace(/\s+/g, ' ').trim() });
  }
}

if (unresolved.length > 0) {
  const summary = unresolved.map((item) => `  - ${item.field}: ${item.value}`).join('\n');
  if (allowPlaceholders) {
    console.warn(
      `[legal-check] WARNING: ${unresolved.length} unresolved legal placeholder(s) allowed for staging/verification build:\n${summary}`,
    );
    process.exit(0);
  }
  console.error(
    `[legal-check] ERROR: Production build blocked. ${unresolved.length} unresolved [placeholder] field(s) remain in config/legal.ts:\n${summary}\n\nReplace all placeholders after legal review before running a production build.`,
  );
  process.exit(1);
}

console.log('[legal-check] OK: No unresolved legal placeholders found.');
