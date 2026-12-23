import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  timeout: 30_000,
  globalSetup: './e2e/globalSetup.ts',
  use: {
    baseURL: 'http://127.0.0.1:5210',
    channel: 'chrome',
    headless: true,
  },
});
