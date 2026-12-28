/**
 * 27 | Utility types
 * ------------------------------------------------------------------------
 * ABOUT
 *   TypeScript can make new types from an existing one:
 *     Partial<T>    every field optional
 *     Pick<T, K>    only these fields
 *     Omit<T, K>    all fields except these
 *     Record<K, V>  an object with keys K and values V
 *
 * WHAT THE TESTS DO
 *   - Build test data with a default and small changes.
 *   - Pick and omit fields.
 *   - Keep one entry per role with Record.
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/27_utilityTypes.spec.ts
 */

import { test, expect } from '@playwright/test';

type User = { username: string; password: string; age: number };
type Role = 'admin' | 'employee';

const defaultUser: User = { username: 'asha', password: 'secret', age: 30 };

// a common "test data builder": change only what the test cares about
const buildUser = (changes: Partial<User> = {}): User => ({ ...defaultUser, ...changes });

test('Partial: override one field', () => {
  expect(buildUser({ age: 17 })).toEqual({ username: 'asha', password: 'secret', age: 17 });
  expect(defaultUser.age).toBe(30); // the default is unchanged
});

test('Pick and Omit', () => {
  const login: Pick<User, 'username' | 'password'> = { username: 'asha', password: 'secret' };
  const { password, ...safe } = defaultUser;
  const toLog: Omit<User, 'password'> = safe; // safe to print: no password

  expect(Object.keys(login)).toEqual(['username', 'password']);
  expect(toLog).not.toHaveProperty('password');
});

test('Record: every role must be present', () => {
  const home: Record<Role, string> = { admin: '/users', employee: '/leaves' };

  expect(Object.keys(home)).toEqual(['admin', 'employee']);
});
