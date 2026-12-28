/**
 * 26 | Generics
 * ------------------------------------------------------------------------
 * ABOUT
 *   A generic is a "type placeholder" <T>. One function works with many types
 *   and still remembers which type it is.
 *
 * WHAT THE TESTS DO
 *   - A small helper that returns the first item of any list.
 *   - One getJson<T>() for different API responses.
 *   - A constraint: T must have an id.
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/26_generics.spec.ts
 */

import { test, expect, APIRequestContext } from '@playwright/test';

const API = 'https://jsonplaceholder.typicode.com';

type User = { id: number; username: string };
type Post = { id: number; title: string };

const first = <T,>(items: T[]): T | undefined => items[0];

const findById = <T extends { id: number }>(items: T[], id: number) =>
  items.find(item => item.id === id);

async function getJson<T>(request: APIRequestContext, path: string): Promise<T> {
  const response = await request.get(`${API}${path}`);
  expect(response.ok()).toBeTruthy();
  return response.json();
}

test('one function, many types', () => {
  expect(first([10, 20])).toBe(10);
  expect(first(['a', 'b'])?.toUpperCase()).toBe('A');
  expect(first([])).toBeUndefined();
});

test('one API helper for users and posts', async ({ request }) => {
  const user = await getJson<User>(request, '/users/1');
  const post = await getJson<Post>(request, '/posts/1');

  expect(user.username).toBeTruthy(); // editor suggests username here
  expect(post.title).toBeTruthy(); // and title here
});

test('constraint: items must have an id', async ({ request }) => {
  const posts = await getJson<Post[]>(request, '/posts');

  expect(findById(posts, 3)?.id).toBe(3);
  // @ts-expect-error numbers have no id
  findById([1, 2], 1);
});
