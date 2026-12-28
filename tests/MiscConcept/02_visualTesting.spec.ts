/**
 * VISUAL TESTING - toHaveScreenshot
 *
 * What is it?
 *   Playwright takes a screenshot and compares it, pixel by pixel, with a saved
 *   "baseline" picture. A difference fails the test.
 *   In simple words: spot the difference, done by the computer.
 *
 * What the tests do:
 *   1. compare the whole login page
 *   2. compare a single element (the login box)
 *   3. mask an area that may change, so it is ignored
 *
 * First run:
 *   There is no baseline yet, so create it once:
 *     npx playwright test tests/MiscConcept/02_visualTesting.spec.ts --project=chromium --update-snapshots
 *   Baselines are saved next to this file in 02_visualTesting.spec.ts-snapshots/.
 *   They differ between Windows, macOS and Linux (see the file name).
 *
 * Later runs:
 *   npx playwright test tests/MiscConcept/02_visualTesting.spec.ts --project=chromium
 *   On failure, the HTML report (npm run report) shows expected, actual and diff.
 *
 * Try it: in test 1, add this line before the screenshot and watch it fail:
 *   await page.locator('#login-button').evaluate(el => el.style.background = 'red');
 *
 * Do not run with HIGHLIGHT=1: the outlines would show up in the pictures.
 */

import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('full page matches the baseline', async ({ page }) => {
  await expect(page).toHaveScreenshot('login-page.png', { fullPage: true });
});

test('login box matches the baseline', async ({ page }) => {
  await expect(page.locator('#login_button_container')).toHaveScreenshot('login-box.png');
});

test('masked area is ignored', async ({ page }) => {
  // whatever is typed here is covered by a solid box in the picture
  await page.getByPlaceholder('Username').fill(`user-${Date.now()}`);
  await page.getByPlaceholder('Password').focus();

  await expect(page).toHaveScreenshot('login-masked.png', {
    mask: [page.getByPlaceholder('Username')],
    maxDiffPixelRatio: 0.01, // allow up to 1% of pixels to differ
  });
});
