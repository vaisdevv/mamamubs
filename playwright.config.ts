import { defineConfig } from '@playwright/test';
import { randomBytes } from 'node:crypto';
const code = (process.env.PREVIEW_CODE ??= randomBytes(24).toString('hex'));
const server = (port: number, preview = false) => ({
  command: 'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ' + port,
  url: 'http://127.0.0.1:' + port + '/api/health',
  reuseExistingServer: false,
  timeout: 60000,
  env: {
    APP_MODE: preview ? 'preview' : 'local',
    NEXT_TELEMETRY_DISABLED: '1',
    PREVIEW_CODE: code,
    PREVIEW_EXTRAS: 'true',
    LOCAL_CONTACT_DEMO: preview ? 'false' : 'true',
    SITE_ORIGIN: '',
    VERCEL: '',
    VERCEL_ENV: '',
  },
});
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  expect: { timeout: 12000 },
  use: {
    baseURL: 'http://127.0.0.1:3171',
    viewport: { width: 360, height: 800 },
    browserName: 'chromium',
    trace: 'off',
    screenshot: 'off',
  },
  webServer: [server(3171), server(3172, true)],
});
