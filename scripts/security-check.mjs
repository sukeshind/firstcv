/**
 * Automated FirstCV Security Gate (`npm run security:check`)
 * Checks:
 * 1. .gitignore covers .env* and .dev.vars
 * 2. No secrets matching common key patterns in source code or built dist/ client output
 * 3. No banned unsafe APIs (eval, new Function, innerHTML, dangerouslySetInnerHTML)
 * 4. No hardcoded secrets inside wrangler.jsonc vars
 * 5. Client-facing files do not reference server-only secret env vars
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

const IGNORE_DIRS = new Set(['node_modules', '.git', '.next', '.vinext', '.cloudflare', '.wrangler', 'coverage', 'dist']);
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.jsonc', '.css', '.md', '.sql', '.html']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

// 1. Check .gitignore
const gitignorePath = path.join(root, '.gitignore');
if (!fs.existsSync(gitignorePath)) {
  errors.push('Missing .gitignore file.');
} else {
  const gi = fs.readFileSync(gitignorePath, 'utf8');
  if (!gi.includes('.env.*')) errors.push('.gitignore must exclude .env.*');
  if (!gi.includes('.dev.vars')) errors.push('.gitignore must exclude .dev.vars');
}

// 2. Secret regex scan across repo source
const SECRET_PATTERNS = [
  { name: 'Google/Gemini API Key', regex: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'Supabase Access Token', regex: /sbp_[0-9a-fA-F]{40}/ },
  { name: 'Razorpay Secret/Live Key', regex: /rzp_(?:live|test)_[0-9A-Za-z]{14,}/ },
  { name: 'PEM Private Key', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

const sourceFiles = walk(root);
for (const file of sourceFiles) {
  const rel = path.relative(root, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const pat of SECRET_PATTERNS) {
    if (pat.regex.test(content)) {
      errors.push(`Possible secret (${pat.name}) detected in ${rel}`);
    }
  }
}

// 3. Banned unsafe APIs in application code
const APP_DIRS = ['app', 'components', 'lib', 'config'].map((d) => path.join(root, d));
const BANNED_APIS = [
  { name: 'eval(', regex: /\beval\s*\(/ },
  { name: 'new Function', regex: /\bnew\s+Function\b/ },
  { name: '.innerHTML', regex: /\.innerHTML\s*=/ },
  { name: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/ },
  { name: 'X-Forwarded-For trust', regex: /headers\.get\(\s*['"]x-forwarded-for['"]\s*\)/i },
];

for (const dir of APP_DIRS) {
  for (const file of walk(dir)) {
    const rel = path.relative(root, file);
    const content = fs.readFileSync(file, 'utf8');
    for (const rule of BANNED_APIS) {
      if (rule.regex.test(content)) {
        errors.push(`Banned pattern "${rule.name}" found in ${rel}`);
      }
    }
    // Check client components do not reference server-only secret names
    if (content.includes("'use client'") || content.includes('"use client"')) {
      for (const secretName of [
        'SUPABASE_SERVICE_ROLE_KEY',
        'GEMINI_API_KEY',
        'TURNSTILE_SECRET_KEY',
        'RAZORPAY_KEY_SECRET',
        'RAZORPAY_WEBHOOK_SECRET',
        'IP_HASH_SALT',
      ]) {
        if (content.includes(secretName)) {
          errors.push(`Server-only secret "${secretName}" referenced in client file ${rel}`);
        }
      }
    }
  }
}

// 4. Built output scan (.cloudflare/output/.../public or dist/client)
const builtCandidates = [
  path.join(root, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets'),
  path.join(root, 'dist', 'client'),
];
const clientOutputDir = builtCandidates.find((dir) => fs.existsSync(dir));
if (clientOutputDir) {
  let scannedCount = 0;
  for (const file of walk(clientOutputDir)) {
    scannedCount++;
    const rel = path.relative(root, file);
    const content = fs.readFileSync(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.regex.test(content)) {
        errors.push(`CRITICAL: Secret (${pat.name}) found in built client bundle ${rel}`);
      }
    }
    for (const secretName of ['SUPABASE_SERVICE_ROLE_KEY', 'GEMINI_API_KEY', 'RAZORPAY_KEY_SECRET', 'TURNSTILE_SECRET_KEY', 'IP_HASH_SALT']) {
      if (content.includes(secretName)) {
        errors.push(`CRITICAL: Server env name "${secretName}" leaked into client bundle ${rel}`);
      }
    }
  }
  console.log(`[security-check] Scanned ${scannedCount} built client asset file(s) in ${path.relative(root, clientOutputDir)}.`);
} else {
  warnings.push('No built client assets folder found — run build before final bundle scan.');
}

// 5. wrangler.jsonc check
const wranglerPath = path.join(root, 'wrangler.jsonc');
if (fs.existsSync(wranglerPath)) {
  const wc = fs.readFileSync(wranglerPath, 'utf8');
  for (const secretName of ['GEMINI_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'TURNSTILE_SECRET_KEY', 'RAZORPAY_KEY_SECRET']) {
    if (wc.includes(secretName)) {
      errors.push(`wrangler.jsonc must NOT contain secret key name "${secretName}".`);
    }
  }
}

if (warnings.length > 0) {
  for (const w of warnings) console.warn(`[security-check] WARN: ${w}`);
}

if (errors.length > 0) {
  console.error(`[security-check] FAILED (${errors.length} issue(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`[security-check] PASSED: Scanned ${sourceFiles.length} source files with zero issues.`);
