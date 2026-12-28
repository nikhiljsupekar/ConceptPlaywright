/**
 * Custom fixtures: a test asks for "manager" and receives a logged-in manager.
 * Code before use() is the setup, code after use() is the cleanup.
 * Only the fixtures a test asks for are created.
 */

import { test as base, Browser } from '@playwright/test';
import { createLeaveApp } from './roleApp';
import { DashboardPage, LoginPage } from './pages';

type Connect = ReturnType<typeof createLeaveApp>;
type Roles = {
  app: Connect;
  admin: DashboardPage;
  manager: DashboardPage;
  employee: DashboardPage;
};

async function loggedIn(
  browser: Browser,
  app: Connect,
  user: string,
  use: (dashboard: DashboardPage) => Promise<void>
) {
  const context = await browser.newContext();
  await app(context);
  const page = await context.newPage();
  await new LoginPage(page).loginAs(user);
  await use(new DashboardPage(page));
  await context.close();
}

export const test = base.extend<Roles>({
  app: async ({}, use) => {
    await use(createLeaveApp()); // one shared "database" per test
  },
  admin: async ({ browser, app }, use) => loggedIn(browser, app, 'admin', use),
  manager: async ({ browser, app }, use) => loggedIn(browser, app, 'manager', use),
  employee: async ({ browser, app }, use) => loggedIn(browser, app, 'employee', use),
});

export { expect } from '@playwright/test';
