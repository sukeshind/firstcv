import { defineConfig } from '@cloudflare/config/public';

/**
 * Cloudflare Workers configuration for `@cloudflare/vite-plugin` v2 (`vinext`).
 * Keep `wrangler.jsonc` aligned for Wrangler-based deploys/secrets.
 * Secrets are NEVER placed here — upload them via `wrangler secret put` or `cf`.
 */
export default defineConfig({
  worker: {
    name: 'firstcv',
    compatibilityDate: '2026-12-24',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: 'vinext/server/app-router-entry',
    assets: {
      notFoundHandling: 'none',
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    workersDev: true,
    previewUrls: true,
  },
});
