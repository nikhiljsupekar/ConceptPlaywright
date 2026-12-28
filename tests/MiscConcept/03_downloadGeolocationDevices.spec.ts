/**
 * DOWNLOADS, GEOLOCATION and DEVICE EMULATION
 *
 * Downloads
 *   page.waitForEvent('download') catches the file. Start waiting BEFORE the
 *   click, then save it with download.saveAs().
 *
 * Geolocation
 *   The browser context can pretend to be anywhere on earth. The page also
 *   needs the 'geolocation' permission, and must be served over https.
 *
 * Device emulation
 *   devices['Pixel 7'] sets screen size, user agent, touch and pixel density.
 *   It imitates a phone inside desktop Chromium; it is not a real phone.
 *
 * The download test builds its own small page with setContent(), so it does
 * not depend on a practice site.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/03_downloadGeolocationDevices.spec.ts --project=chromium --headed
 */

import { test, expect, devices } from '@playwright/test';
import * as fs from 'fs';

const SITE = 'https://www.saucedemo.com';

test('download a file and read it', async ({ page }, testInfo) => {
  await page.setContent(
    '<a download="report.txt" href="data:text/plain,Hello%20from%20Playwright">Download report</a>'
  );

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download report' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('report.txt');

  const savedAs = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(savedAs);
  expect(fs.readFileSync(savedAs, 'utf-8')).toBe('Hello from Playwright');
});

test.describe('geolocation', () => {
  test.use({
    geolocation: { latitude: 18.5204, longitude: 73.8567 }, // Pune
    permissions: ['geolocation'],
  });

  const readLocation = () =>
    new Promise<{ lat: number; lon: number }>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(
        p => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
        err => reject(new Error(err.message))
      )
    );

  test('page sees the fake location, and it can be changed', async ({ page, context }) => {
    await page.goto(SITE);
    expect(await page.evaluate(readLocation)).toEqual({ lat: 18.5204, lon: 73.8567 });

    await context.setGeolocation({ latitude: 51.5074, longitude: -0.1278 }); // London
    expect(await page.evaluate(readLocation)).toEqual({ lat: 51.5074, lon: -0.1278 });
  });
});

test('emulate a phone', async ({ browser }) => {
  const phone = devices['Pixel 7'];
  const context = await browser.newContext({ ...phone });
  const page = await context.newPage();
  await page.goto(SITE);

  expect(page.viewportSize()).toEqual(phone.viewport);
  expect(await page.evaluate(() => navigator.userAgent)).toContain('Android');
  expect(await page.evaluate(() => navigator.maxTouchPoints)).toBeGreaterThan(0);

  // tap() works only on touch devices
  await page.getByRole('button', { name: 'Login' }).tap();
  await expect(page.locator('[data-test="error"]')).toContainText('Username is required');

  await context.close();
});
