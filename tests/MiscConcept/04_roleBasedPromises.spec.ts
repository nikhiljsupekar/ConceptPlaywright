/**
 * ROLE BASED TESTING with MULTIPLE CONTEXTS and PROMISES
 *
 * Browser context
 *   A context is like a separate incognito window: its own cookies and storage.
 *   Three contexts = three users logged in at the same time, in one browser.
 *     context1 -> Admin,  context2 -> Manager,  context3 -> Employee
 *   The practice app is in roleApp.ts (no internet needed).
 *
 * Promises
 *   A promise is a result that arrives later. It is pending, then either
 *   fulfilled (success) or rejected (error). await waits for it.
 *
 *   Promise.resolve(x)    already successful, with value x
 *   Promise.reject(e)     already failed, with error e
 *   Promise.all           waits for ALL; fails as soon as ONE fails
 *   Promise.allSettled    waits for ALL; never fails, reports each result
 *   Promise.any           first SUCCESS; fails only if all fail
 *   Promise.race          first one to FINISH, success or failure
 *
 * Remember: the work starts when a function is CALLED, not when it is awaited.
 * Promise.all only waits for actions that are already running.
 *
 * Run it (three windows at once):
 *   npx playwright test tests/MiscConcept/04_roleBasedPromises.spec.ts --project=chromium --headed --workers=1
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import { APP_URL, createLeaveApp } from './roleApp';

let context1: BrowserContext, context2: BrowserContext, context3: BrowserContext;
let adminPage: Page, managerPage: Page, employeePage: Page;

test.beforeEach(async ({ browser }) => {
  const connect = createLeaveApp(); // fresh data for every test

  [context1, context2, context3] = await Promise.all([
    browser.newContext(),
    browser.newContext(),
    browser.newContext(),
  ]);
  await Promise.all([context1, context2, context3].map(connect));

  [adminPage, managerPage, employeePage] = await Promise.all([
    context1.newPage(),
    context2.newPage(),
    context3.newPage(),
  ]);
});

test.afterEach(async () => {
  await Promise.all([context1.close(), context2.close(), context3.close()]);
});

/** Logs in and resolves with the dashboard heading, or rejects on a wrong password. */
async function login(page: Page, user: string, password = `${user}123`): Promise<string> {
  await page.goto(APP_URL);
  await page.getByPlaceholder('Username').fill(user);
  await page.getByPlaceholder('Password').fill(password);

  // start listening BEFORE the click, so a fast response is not missed
  const [response] = await Promise.all([
    page.waitForResponse('**/api/login'),
    page.getByRole('button', { name: 'Login' }).click(),
  ]);
  if (!response.ok()) throw new Error(`${user}: invalid login`);

  return page.getByRole('heading', { level: 1 }).innerText();
}

test('Promise.all - three roles log in at the same time', async () => {
  const titles = await Promise.all([
    login(adminPage, 'admin'),
    login(managerPage, 'manager'),
    login(employeePage, 'employee'),
  ]);

  // results keep the order of the list, not the order of finishing
  expect(titles).toEqual(['Admin Dashboard', 'Manager Dashboard', 'Employee Dashboard']);

  // each role sees only its own features
  await expect(adminPage.getByRole('heading', { name: 'Users' })).toBeVisible();
  await expect(managerPage.getByRole('heading', { name: 'Users' })).toBeHidden();
  await expect(employeePage.getByRole('button', { name: 'Apply leave' })).toBeVisible();
  await expect(managerPage.getByRole('button', { name: 'Apply leave' })).toBeHidden();
});

test('workflow - employee applies, manager approves, admin sees it', async () => {
  await Promise.all([
    login(adminPage, 'admin'),
    login(managerPage, 'manager'),
    login(employeePage, 'employee'),
  ]);

  // these steps depend on each other, so they run one after another
  await employeePage.getByPlaceholder('Reason').fill('Family function');
  await employeePage.getByRole('button', { name: 'Apply leave' }).click();
  await expect(employeePage.getByRole('listitem')).toContainText('Pending');

  await managerPage.getByRole('button', { name: 'Refresh' }).click();
  await managerPage.getByRole('button', { name: 'Approve' }).click();
  await expect(managerPage.getByRole('listitem')).toContainText('Approved');

  // these two checks are independent, so they can run together
  await Promise.all(
    [adminPage, employeePage].map(async page => {
      await page.getByRole('button', { name: 'Refresh' }).click();
      await expect(page.getByRole('listitem')).toContainText('Family function - Approved');
    })
  );
});

test('Promise.allSettled - collect every result, even failures', async () => {
  const results = await Promise.allSettled([
    login(adminPage, 'admin'),
    login(managerPage, 'manager', 'wrong-password'),
    login(employeePage, 'employee'),
  ]);

  expect(results.map(r => r.status)).toEqual(['fulfilled', 'rejected', 'fulfilled']);
  await expect(managerPage.getByRole('alert')).toHaveText('Invalid login');
});

test('Promise.all fails fast when one login fails', async () => {
  const logins = [
    login(adminPage, 'admin'),
    login(managerPage, 'manager', 'wrong-password'),
    login(employeePage, 'employee'),
  ];

  await expect(Promise.all(logins)).rejects.toThrow('manager: invalid login');

  // the other logins were not cancelled; let them finish before closing the contexts
  await Promise.allSettled(logins);
});

test('Promise.any and Promise.race - which one is first?', async () => {
  // employee fails quickly (wrong password); admin and manager succeed later
  const logins = [
    login(employeePage, 'employee', 'wrong-password'),
    login(managerPage, 'manager'),
    login(adminPage, 'admin'),
  ];

  const firstSuccess = Promise.any(logins); // skips the failure
  const firstFinished = Promise.race(logins); // takes the failure

  await expect(firstFinished).rejects.toThrow('employee: invalid login');
  expect(await firstSuccess).toBe('Manager Dashboard');
  await Promise.allSettled(logins);
});

test('Promise.any fails only when every login fails', async () => {
  const error = await Promise.any([
    login(adminPage, 'admin', 'x'),
    login(managerPage, 'manager', 'x'),
    login(employeePage, 'employee', 'x'),
  ]).catch((e: AggregateError) => e);

  expect((error as AggregateError).errors).toHaveLength(3);
});

test('Promise.resolve and Promise.reject', async () => {
  await expect(Promise.resolve('Admin')).resolves.toBe('Admin');
  await expect(Promise.reject(new Error('No access'))).rejects.toThrow('No access');

  // a plain value can sit next to a real promise inside Promise.all
  const [role, title] = await Promise.all([Promise.resolve('Admin'), login(adminPage, 'admin')]);
  expect(title).toBe(`${role} Dashboard`);
});
