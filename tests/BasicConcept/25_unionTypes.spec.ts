/**
 * 25 | Union types and narrowing
 * ------------------------------------------------------------------------
 * ABOUT
 *   A union says "one of these": 'pass' | 'fail'  or  string | number.
 *   Narrowing means checking which one you have before using it.
 *
 * WHAT THE TESTS DO
 *   - Restrict a value to a few strings.
 *   - Narrow with typeof.
 *   - Narrow a result object by its "status" field.
 *   - Handle an unknown error safely.
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/25_unionTypes.spec.ts
 */

import { test, expect } from '@playwright/test';

type Status = 'pass' | 'fail';
type Result = { status: 'pass'; duration: number } | { status: 'fail'; error: string };

const icon = (status: Status) => (status === 'pass' ? 'OK' : 'X');
const toId = (id: string | number) => (typeof id === 'number' ? `TC-${id}` : id.toUpperCase());
const describe = (result: Result) =>
  result.status === 'pass' ? `passed in ${result.duration} ms` : `failed: ${result.error}`;

test('only listed values are allowed', () => {
  expect(icon('pass')).toBe('OK');
  // @ts-expect-error 'skip' is not part of Status
  icon('skip');
});

test('narrow with typeof', () => {
  expect(toId(7)).toBe('TC-7');
  expect(toId('tc-9')).toBe('TC-9');
});

test('narrow by the status field', () => {
  expect(describe({ status: 'pass', duration: 20 })).toBe('passed in 20 ms');
  expect(describe({ status: 'fail', error: 'timeout' })).toBe('failed: timeout');
});

test('an error in catch is unknown until checked', async ({ page }) => {
  await page.setContent('<p>empty page</p>');
  try {
    await page.getByRole('button').click({ timeout: 500 });
    throw new Error('the click should have failed');
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    expect(message).toContain('Timeout');
  }
});
