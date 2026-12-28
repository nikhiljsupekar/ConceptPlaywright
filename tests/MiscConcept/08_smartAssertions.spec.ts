/**
 * SMART ASSERTIONS - handle slow and changing results without fixed waits
 *
 *   expect(locator)...   retries until it passes or times out
 *   expect.soft          records a failure and CONTINUES the test
 *   expect.poll          calls a function again until the value matches
 *   toPass               retries a whole block of steps and assertions
 *
 * The test builds its own page, so no website is needed.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/08_smartAssertions.spec.ts --project=chromium --headed
 */

import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.setContent(`
    <h1>Order 101</h1>
    <p id="status">Processing</p>
    <p id="count">0</p>
    <button id="check">Check stock</button>
    <p id="stock"></p>
    <script>
      setTimeout(() => document.getElementById('status').textContent = 'Delivered', 2000);
      let count = 0;
      setInterval(() => document.getElementById('count').textContent = ++count, 300);
      let clicks = 0;
      document.getElementById('check').onclick = () =>
        document.getElementById('stock').textContent = ++clicks < 3 ? 'Unknown' : 'In stock';
    </script>`);
});

test('auto-retrying assertion waits for the text', async ({ page }) => {
  await expect(page.locator('#status')).toHaveText('Delivered');
});

test('expect.soft checks everything before failing', async ({ page }) => {
  await expect.soft(page.getByRole('heading')).toHaveText('Order 101');
  await expect.soft(page.getByRole('button')).toHaveText('Check stock');
  // try it: change both texts above and see two failures in one run
});

test('expect.poll repeats a function', async ({ page }) => {
  await expect
    .poll(async () => Number(await page.locator('#count').innerText()), { timeout: 5000 })
    .toBeGreaterThanOrEqual(5);
});

test('toPass repeats actions and assertions together', async ({ page }) => {
  await expect(async () => {
    await page.getByRole('button', { name: 'Check stock' }).click();
    await expect(page.locator('#stock')).toHaveText('In stock', { timeout: 200 });
  }).toPass({ timeout: 5000 });
});
