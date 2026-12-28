/**
 * 22 | Object.freeze(), shallow and deep
 * ------------------------------------------------------------------------
 * ABOUT
 *   Object.freeze() locks an object while the code runs: properties cannot be
 *   added, removed or changed. Useful for shared test data.
 *   "Shallow" means only the first level; "deep" means every nested level.
 *   The same idea applies to copying: { ...obj } is shallow, structuredClone is deep.
 *
 * WHAT THE TESTS DO
 *   - Show that a frozen object cannot be changed.
 *   - Show that freeze is SHALLOW: nested objects can still be changed.
 *   - Fix that with a small deepFreeze() helper.
 *   - Compare with const and as const.
 *   - Compare a shallow copy (spread) with a deep copy (structuredClone).
 *   - Use frozen test data to fill a login form.
 *
 * KEY CONCEPTS
 *   Object.freeze, Object.isFrozen, Readonly, as const, expect().toThrow,
 *   spread copy, structuredClone
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/22_objectFreeze.spec.ts --headed
 */

import { test, expect } from '@playwright/test';

/** Freezes the object and every object inside it. */
function deepFreeze<T extends object>(obj: T): Readonly<T> {
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object') deepFreeze(value);
  }
  return Object.freeze(obj);
}

test('a frozen object cannot be changed', () => {
  const config = Object.freeze({ url: 'https://www.saucedemo.com', retries: 2 });

  // "as any" switches off the TypeScript check, to show what happens at runtime
  expect(() => ((config as any).retries = 5)).toThrow(TypeError);
  expect(() => ((config as any).timeout = 100)).toThrow(TypeError);
  expect(() => delete (config as any).url).toThrow(TypeError);

  expect(config.retries).toBe(2);
  expect(Object.isFrozen(config)).toBe(true);
});

test('freeze is shallow: nested objects can still change', () => {
  const users = Object.freeze({ admin: { username: 'admin', password: 'admin123' } });

  users.admin.password = 'changed'; // allowed!

  expect(users.admin.password).toBe('changed');
  expect(Object.isFrozen(users.admin)).toBe(false);
});

test('deepFreeze protects every level', () => {
  const users = deepFreeze({ admin: { username: 'admin', password: 'admin123' } });

  expect(() => (users.admin.password = 'changed')).toThrow(TypeError);
  expect(users.admin.password).toBe('admin123');
});

test('const and as const do not protect at runtime', () => {
  // const stops reassigning the variable, not changing the object
  const browserList = ['chromium'];
  browserList.push('firefox');
  expect(browserList).toEqual(['chromium', 'firefox']);

  // as const is only a TypeScript check; it disappears when the code runs
  const roles = ['admin', 'employee'] as const;
  (roles as any).push('manager');
  expect(roles).toHaveLength(3);
});

test('shallow copy shares the nested object', () => {
  const original = { name: 'admin', address: { city: 'Pune' } };
  const copy = { ...original };

  copy.name = 'manager'; // level 1 is copied
  copy.address.city = 'Mumbai'; // level 2 is the SAME object

  expect(original.name).toBe('admin');
  expect(original.address.city).toBe('Mumbai'); // the original changed too
  expect(copy.address).toBe(original.address);
});

test('deep copy is completely separate', () => {
  const original = { name: 'admin', address: { city: 'Pune' } };
  const copy = structuredClone(original);

  copy.address.city = 'Mumbai';

  expect(original.address.city).toBe('Pune');
  expect(copy.address).not.toBe(original.address);
});

test('edit a deep copy of frozen test data', () => {
  const master = deepFreeze({ user: { username: 'admin', password: 'admin123' } });

  // a copy is not frozen, so one test can change it without affecting others
  const mine = structuredClone(master) as { user: { username: string; password: string } };
  mine.user.password = 'wrong-password';

  expect(master.user.password).toBe('admin123');
  expect(Object.isFrozen(mine.user)).toBe(false);
});

test('fill a form with frozen test data', async ({ page }) => {
  const user = Object.freeze({ username: 'standard_user', password: 'secret_sauce' });

  await page.goto('https://www.saucedemo.com');
  await page.getByPlaceholder('Username').fill(user.username);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Products')).toBeVisible();
});
