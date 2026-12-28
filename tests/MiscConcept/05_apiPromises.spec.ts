/**
 * PROMISES with API TESTING
 *
 * Practice API: https://dummyjson.com (free, no key)
 *   ?delay=2000            answers after 2 seconds (to make "who is first?" visible)
 *   /http/500/Boom         returns any status code you ask for
 *   /auth/login            returns a token; users have a role: admin, moderator, user
 *
 *   Promise.all          waits for ALL; fails as soon as ONE fails
 *   Promise.allSettled   waits for ALL; never fails, reports each result
 *   Promise.any          first SUCCESS; fails only if all fail
 *   Promise.race         first one to FINISH, success or failure
 *   Promise.resolve      an already successful promise
 *   Promise.reject       an already failed promise
 *
 * Important: request.get() does NOT reject on 404 or 500. The promise is still
 * "successful" because a response arrived. It rejects only when there is no
 * response at all (network error, timeout). The getJson() helper below throws
 * on a bad status, so the Promise methods can treat it as a failure.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/05_apiPromises.spec.ts --project=chromium
 */

import { test, expect, APIRequestContext } from '@playwright/test';

const API = 'https://dummyjson.com';

async function getJson(request: APIRequestContext, path: string) {
  const response = await request.get(`${API}${path}`);
  if (!response.ok()) throw new Error(`${response.status()} for ${path}`);
  return response.json();
}

test('Promise.all - fetch several resources together', async ({ request }) => {
  const started = Date.now();

  const [user, product, cart] = await Promise.all([
    getJson(request, '/users/1?delay=2000'),
    getJson(request, '/products/1?delay=2000'),
    getJson(request, '/carts/1?delay=2000'),
  ]);

  expect(user.id).toBe(1);
  expect(product.id).toBe(1);
  expect(cart.id).toBe(1);

  // one after another would need at least 6 seconds
  console.log(`three 2s calls took ${Date.now() - started} ms`);
});

test('Promise.all - one bad call fails the whole group', async ({ request }) => {
  await expect(
    Promise.all([
      getJson(request, '/products/1'),
      getJson(request, '/http/500/Boom'),
    ])
  ).rejects.toThrow('500');
});

test('Promise.allSettled - report every result', async ({ request }) => {
  const paths = ['/products/1', '/products/999999', '/users/1', '/http/500/Boom'];

  const results = await Promise.allSettled(paths.map(path => getJson(request, path)));

  results.forEach((result, i) => console.log(paths[i], '->', result.status));
  expect(results.map(r => r.status)).toEqual(['fulfilled', 'rejected', 'fulfilled', 'rejected']);
});

test('Promise.any - first successful answer wins', async ({ request }) => {
  const winner = await Promise.any([
    getJson(request, '/http/500/Boom'),        // fastest, but fails: skipped
    getJson(request, '/products/2?delay=1000'), // first success
    getJson(request, '/products/3?delay=4000'),
  ]);

  expect(winner.id).toBe(2);
});

test('Promise.any - fails only when all fail', async ({ request }) => {
  const error: AggregateError = await Promise.any([
    getJson(request, '/http/404/Missing'),
    getJson(request, '/http/500/Boom'),
  ]).catch(e => e);

  expect(error.errors).toHaveLength(2);
});

test('Promise.race - first to finish wins, even a failure', async ({ request }) => {
  await expect(
    Promise.race([
      getJson(request, '/http/500/Boom'),
      getJson(request, '/products/2?delay=3000'),
    ])
  ).rejects.toThrow('500');
});

test('Promise.race - put a time limit on a slow API', async ({ request }) => {
  let timer: NodeJS.Timeout | undefined;
  const timeLimit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Too slow')), 1000);
  });

  await expect(
    Promise.race([getJson(request, '/products/1?delay=4000'), timeLimit])
  ).rejects.toThrow('Too slow');

  clearTimeout(timer);
});

test('Promise.resolve and Promise.reject', async ({ request }) => {
  // use a ready value when we have it, call the API only when we do not
  const cache: Record<number, { id: number }> = { 1: { id: 1 } };
  const getProduct = (id: number) => {
    if (id <= 0) return Promise.reject(new Error('Invalid id'));
    if (cache[id]) return Promise.resolve(cache[id]);
    return getJson(request, `/products/${id}`);
  };

  expect((await getProduct(1)).id).toBe(1); // from cache
  expect((await getProduct(5)).id).toBe(5); // from API
  await expect(getProduct(-1)).rejects.toThrow('Invalid id'); // no call made
});

test('three roles with three API contexts', async ({ playwright }) => {
  // like context1, context2, context3 in the browser: separate cookies and tokens
  const contexts = await Promise.all([1, 2, 3].map(() => playwright.request.newContext()));
  const users = [
    { username: 'emilys', role: 'admin' },
    { username: 'oliviaw', role: 'moderator' },
    { username: 'averyp', role: 'user' },
  ];

  const profiles = await Promise.all(
    users.map(async ({ username }, i) => {
      const login = await contexts[i].post(`${API}/auth/login`, {
        data: { username, password: `${username}pass` },
      });
      expect(login.ok()).toBeTruthy();
      const { accessToken } = await login.json();

      const me = await contexts[i].get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return me.json();
    })
  );

  expect(profiles.map(p => p.role)).toEqual(users.map(u => u.role));
  await Promise.all(contexts.map(c => c.dispose()));
});
