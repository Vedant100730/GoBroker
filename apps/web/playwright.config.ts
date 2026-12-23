import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:5203',
    channel: 'chrome',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      'node ./node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5203 --strictPort',
    url: 'http://127.0.0.1:5203',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
