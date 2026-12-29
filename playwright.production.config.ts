import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3194';
export default defineConfig({
  testDir: 'tests/production',
  workers: 1,
  timeout: 60000,
  use: { baseURL, viewport: { width: 360, height: 800 } },
  webServer: {
    command: 'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3194',
    url: baseURL + '/api/health',
    reuseExistingServer: false,
    env: {
      VERCEL: '1',
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_PRODUCTION_URL: new URL(baseURL).host,
      APP_MODE: '',
      SITE_ORIGIN: '',
      SESSION_SECRET: '',
      PREVIEW_CODE: '',
      PREVIEW_EXTRAS: 'false',
      LOCAL_CONTACT_DEMO: 'false',
      ALLOW_SUBMISSIONS: 'true',
      ALLOW_CAMPAIGN: 'true',
    },
  },
});
