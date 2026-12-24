/**
 * Generates crisp watermark-free brand assets from `assets/brand/firstcv-icon.svg`:
 * - public/brand/*.svg
 * - public/icons/favicon-16x16.png
 * - public/icons/favicon-32x32.png
 * - public/icons/apple-touch-icon.png (180x180)
 * - public/icons/icon-192x192.png
 * - public/icons/icon-512x512.png
 * - public/favicon.png (32x32)
 * - public/og-image.png (1200x630 dark gradient with logo + approved headline)
 * - public/manifest.webmanifest
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const brandDir = path.join(root, 'assets', 'brand');
const publicDir = path.join(root, 'public');
const iconsDir = path.join(publicDir, 'icons');
const publicBrandDir = path.join(publicDir, 'brand');

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(publicBrandDir, { recursive: true });

for (const name of [
  'firstcv-icon.svg',
  'firstcv-wordmark-dark.svg',
  'firstcv-wordmark-light.svg',
]) {
  fs.copyFileSync(path.join(brandDir, name), path.join(publicBrandDir, name));
}

const iconSvg = fs.readFileSync(path.join(brandDir, 'firstcv-icon.svg'));

const sizes = [
  { size: 16, file: path.join(iconsDir, 'favicon-16x16.png') },
  { size: 32, file: path.join(iconsDir, 'favicon-32x32.png') },
  { size: 32, file: path.join(publicDir, 'favicon.png') },
  { size: 180, file: path.join(iconsDir, 'apple-touch-icon.png') },
  { size: 192, file: path.join(iconsDir, 'icon-192x192.png') },
  { size: 512, file: path.join(iconsDir, 'icon-512x512.png') },
];

for (const { size, file } of sizes) {
  await sharp(iconSvg).resize(size, size).png({ compressionLevel: 9 }).toFile(file);
}

// 1200x630 dark gradient OpenGraph share image
const ogSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B0B0F" />
      <stop offset="55%" stop-color="#13131A" />
      <stop offset="100%" stop-color="#0B0B0F" />
    </linearGradient>
    <radialGradient id="glow1" cx="85%" cy="20%" r="55%">
      <stop offset="0%" stop-color="#FF5A1F" stop-opacity="0.34" />
      <stop offset="60%" stop-color="#FFA23D" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#0B0B0F" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glow2" cx="15%" cy="88%" r="48%">
      <stop offset="0%" stop-color="#FFA23D" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#0B0B0F" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="orange" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF5A1F" />
      <stop offset="100%" stop-color="#FFA23D" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow1)" />
  <rect width="1200" height="630" fill="url(#glow2)" />
  <rect x="40" y="40" width="1120" height="550" rx="36" fill="#FFFFFF" fill-opacity="0.03" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1.5" />

  <!-- Icon -->
  <rect x="92" y="102" width="76" height="76" rx="19" fill="#16161D" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1.5" />
  <rect x="110" y="118" width="9" height="44" rx="4.5" fill="#FFFFFF" />
  <rect x="110" y="118" width="32" height="9" rx="4.5" fill="#FFFFFF" />
  <rect x="110" y="136" width="26" height="9" rx="4.5" fill="#FFFFFF" />
  <circle cx="150" cy="122.5" r="6" fill="url(#orange)" />

  <!-- Wordmark -->
  <text x="188" y="156" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="44" font-weight="800" letter-spacing="-1.5" fill="#FFFFFF">First<tspan fill="url(#orange)">CV</tspan></text>

  <!-- Pill -->
  <rect x="92" y="232" width="290" height="42" rx="21" fill="#FF6A1A" fill-opacity="0.14" stroke="#FF6A1A" stroke-opacity="0.38" stroke-width="1" />
  <text x="237" y="259" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#FFA23D">Free for freshers in India</text>

  <!-- Approved Headline -->
  <text x="92" y="366" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-2.5" fill="#FFFFFF">Build your ATS resume</text>
  <text x="92" y="446" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-2.5" fill="url(#orange)">in just a minute</text>

  <!-- Subtitle -->
  <text x="92" y="520" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="26" font-weight="400" fill="#C4C4CC">Five ATS-friendly templates · Live PDF preview · PDF &amp; DOCX export · By Awatus</text>
</svg>`);

await sharp(ogSvg).resize(1200, 630).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'og-image.png'));

// Web app manifest
const manifest = {
  name: 'FirstCV — AI Resume Builder',
  short_name: 'FirstCV',
  description: 'Build your ATS resume in just a minute. Free for freshers and students in India.',
  start_url: '/',
  display: 'standalone',
  background_color: '#0B0B0F',
  theme_color: '#FF6A1A',
  lang: 'en-IN',
  icons: [
    { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};
fs.writeFileSync(path.join(publicDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');

console.log('[brand-assets] Generated favicons, manifest, SVGs, and 1200x630 og-image.png');
