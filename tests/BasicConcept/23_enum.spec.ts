/**
 * 23 | Enum
 * ------------------------------------------------------------------------
 * ABOUT
 *   An enum is a named set of fixed values. It stops typing mistakes.
 *
 * WHAT THE TESTS DO
 *   - Use a string enum and list its values.
 *   - Show how a number enum behaves differently.
 *   - Compare with an "as const" object, a common lighter alternative.
 *   - Log in with a user picked from an enum.
 *
 * NOTE
 *   "// @ts-expect-error" marks a line TypeScript must reject. Playwright does
 *   not check types while running: check them with  npx tsc --noEmit
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/23_enum.spec.ts --headed
 */

import { test, expect } from '@playwright/test';

enum User {
  Standard = 'standard_user',
  Locked = 'locked_out_user',
}

enum Priority {
  Low, // 0
  Medium, // 1
  High, // 2
}

const Env = { Dev: 'dev', QA: 'qa' } as const;
type Env = (typeof Env)[keyof typeof Env]; // 'dev' | 'qa'

test('string enum', () => {
  expect(User.Standard).toBe('standard_user');
  expect(Object.values(User)).toEqual(['standard_user', 'locked_out_user']);
});

test('number enum also maps the number back to the name', () => {
  expect(Priority.High).toBe(2);
  expect(Priority[2]).toBe('High');
  expect(Priority.High > Priority.Low).toBe(true);
});

test('as const object instead of enum', () => {
  const open = (env: Env) => `open ${env}`;

  expect(open(Env.QA)).toBe('open qa');
  expect(open('dev')).toBe('open dev'); // a plain string is fine here
  // @ts-expect-error 'prod' is not one of the allowed values
  open('prod');
});

for (const user of Object.values(User)) {
  test(`log in as ${user}`, async ({ page }) => {
    await page.goto('https://www.saucedemo.com');
    await page.getByPlaceholder('Username').fill(user);
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    if (user === User.Locked) {
      await expect(page.locator('[data-test="error"]')).toContainText('locked out');
    } else {
      await expect(page.getByText('Products')).toBeVisible();
    }
  });
}
