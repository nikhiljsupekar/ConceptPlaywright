/**
 * WORKERS - how Playwright runs tests in parallel
 *
 * A worker is a separate Node process with its own browser.
 *   workerIndex     unique number of the process (a new one after a failure)
 *   parallelIndex   seat number, 0 to workers-1 (reused)
 *
 * Modes
 *   default     tests in one file run in order, in one worker
 *   parallel    tests may run at the same time in different workers
 *   serial      tests run in order; if one fails, the rest are skipped
 * (This project sets fullyParallel: true, so parallel is already the default here.)
 *
 * Important: variables are NOT shared between workers. Each process has its own
 * copy, so never let one test depend on a variable another test changed
 * (serial mode is the exception, and should be rare).
 *
 * Try these and watch the console:
 *   npx playwright test tests/MiscConcept/12_workers.spec.ts --project=chromium --workers=1
 *   npx playwright test tests/MiscConcept/12_workers.spec.ts --project=chromium --workers=3
 *
 * SHARDING splits the tests across machines (each shard has its own workers):
 *   npx playwright test tests/MiscConcept --project=chromium --shard=1/2
 *   npx playwright test tests/MiscConcept --project=chromium --shard=2/2
 */

import { test, expect, Page } from '@playwright/test';

test.describe('parallel', () => {
  test.describe.configure({ mode: 'parallel' });

  for (const name of ['A', 'B', 'C']) {
    test(`test ${name} reports its worker`, async ({}, testInfo) => {
      console.log(
        `${name}: workerIndex=${testInfo.workerIndex} parallelIndex=${testInfo.parallelIndex} pid=${process.pid}`
      );
      await new Promise(resolve => setTimeout(resolve, 1000)); // pretend work, so overlap is visible
      expect(testInfo.parallelIndex).toBeLessThan(testInfo.config.workers);
    });
  }
});

test.describe('serial: one page shared by dependent steps', () => {
  test.describe.configure({ mode: 'serial' });
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await page.setContent('<ul id="cart"></ul>');
  });
  test.afterAll(async () => {
    await page.close();
  });

  test('step 1: add an item', async () => {
    await page.locator('#cart').evaluate(el => (el.innerHTML = '<li>Book</li>'));
    await expect(page.getByRole('listitem')).toHaveCount(1);
  });

  test('step 2: the item is still there', async () => {
    await expect(page.getByRole('listitem')).toHaveText('Book');
  });
});
