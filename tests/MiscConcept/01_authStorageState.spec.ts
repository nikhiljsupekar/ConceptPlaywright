/**
 * AUTHENTICATION STATE - storageState
 *
 * What is it?
 *   After a login the browser remembers you through cookies and localStorage.
 *   storageState() saves both to a JSON file. A new browser context that loads
 *   the file starts already logged in.
 *   In simple words: log in once, reuse the ticket.
 *
 * What the tests do:
 *   beforeAll  logs in once through the UI and saves the state to .auth/
 *   test 1     opens the inventory page directly, without logging in
 *   test 2     shows what is inside the saved file
 *   test 3     starts with an empty state and is sent back to the login page
 *
 * Note: .auth/ is in .gitignore. Never commit a real session file.
 * In bigger projects the login usually lives in a "setup" project in the config.
 *
 * Practice site: https://www.saucedemo.com (public demo login)
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/01_authStorageState.spec.ts --project=chromium --headed
 */

import { test, expect } from '@playwright/test';
import * as fs from 'fs';

const SITE = 'https://www.saucedemo.com';
const AUTH_FILE = '.auth/saucedemo.json';

// one worker, in order, so the login really happens only once
test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage({ storageState: undefined });
  await page.goto(SITE);
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory/);
  await page.context().storageState({ path: AUTH_FILE });
  await page.close();
});

test.describe('with the saved login', () => {
  test.use({ storageState: AUTH_FILE });

  test('opens the inventory page without logging in', async ({ page }) => {
    await page.goto(`${SITE}/inventory.html`);
    await expect(page.getByText('Products')).toBeVisible();
  });

  test('the saved file holds the session cookie', async () => {
    const state = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    const names = state.cookies.map((c: { name: string }) => c.name);
    expect(names).toContain('session-username');
  });
});

test.describe('without a saved login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('is blocked from the inventory page', async ({ page }) => {
    await page.goto(`${SITE}/inventory.html`);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.locator('[data-test="error"]')).toContainText('logged in');
  });
});
