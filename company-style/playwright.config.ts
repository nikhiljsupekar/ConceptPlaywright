import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// pick the environment: TEST_ENV=dev (default) or TEST_ENV=qa
const testEnv = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.join(__dirname, 'config', `${testEnv}.env`), quiet: true });

const baseURL = process.env.BASE_URL!;
if (!baseURL) throw new Error(`No BASE_URL for TEST_ENV=${testEnv}`);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  outputDir: 'test-results',
  // CI shards write "blob" reports that are merged into one HTML report afterwards
  reporter: process.env.CI
    ? [['list'], ['blob', { outputDir: 'blob-report' }]]
    : [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  // only for this practice app; a real company points BASE_URL at a deployed server
  webServer: {
    command: 'node app/server.js',
    url: `${baseURL}/health`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: new URL(baseURL).port },
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
  ],
});
