/**
 * NETWORK MOCKING - page.route
 *
 * What is it?
 *   Playwright can catch a request before it leaves the browser and decide
 *   what happens: answer it itself, change the real answer, or block it.
 *   In simple words: you play the role of the server.
 *
 *   route.fulfill()   send your own response
 *   route.fetch()     get the real response, then change it
 *   route.abort()     make the request fail
 *   route.continue()  let it go through
 *
 * A page.route() wins over a context.route(), so we can override the practice
 * app from roleApp.ts for one test.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/06_networkMocking.spec.ts --project=chromium --headed
 */

import { test, expect, Page } from '@playwright/test';
import { APP_URL, createLeaveApp } from './roleApp';

test.beforeEach(async ({ context }) => {
  await createLeaveApp()(context);
});

async function loginAsEmployee(page: Page) {
  await page.goto(APP_URL);
  await page.getByPlaceholder('Username').fill('employee');
  await page.getByPlaceholder('Password').fill('employee123');
  await page.getByRole('button', { name: 'Login' }).click();
}

test('fake data: show leaves that do not exist', async ({ page }) => {
  await page.route('**/api/leaves', route =>
    route.fulfill({ json: [{ id: 1, reason: 'Mocked holiday', status: 'Approved' }] })
  );
  await loginAsEmployee(page);
  await expect(page.getByRole('listitem')).toHaveText('Mocked holiday - Approved');
});

test('fake error: what does the user see on a 500?', async ({ page }) => {
  await page.route('**/api/login', route =>
    route.fulfill({ status: 500, json: { message: 'Server is down' } })
  );
  await loginAsEmployee(page);
  await expect(page.getByRole('alert')).toHaveText('Server is down');
});

test('check what the browser sent', async ({ page }) => {
  await loginAsEmployee(page);
  await page.getByPlaceholder('Reason').fill('Exam');

  const requestPromise = page.waitForRequest(
    r => r.url().endsWith('/api/leaves') && r.method() === 'POST'
  );
  await page.getByRole('button', { name: 'Apply leave' }).click();

  expect((await requestPromise).postDataJSON()).toEqual({ reason: 'Exam' });
});

test('change a real response', async ({ page }) => {
  await page.route('https://dummyjson.com/products/1', async route => {
    const response = await route.fetch();
    const product = await response.json();
    await route.fulfill({ response, json: { ...product, title: 'Changed by Playwright' } });
  });

  await page.goto('https://dummyjson.com/products/1');
  await expect(page.locator('body')).toContainText('Changed by Playwright');
});

test('block images', async ({ page }) => {
  let blocked = 0;
  await page.route(/\.(png|jpe?g|svg)$/, route => {
    blocked++;
    return route.abort();
  });

  await page.goto('https://www.saucedemo.com');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products')).toBeVisible();
  await expect.poll(() => blocked).toBeGreaterThan(0);
});
