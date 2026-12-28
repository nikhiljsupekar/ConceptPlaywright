/**
 * SHARED SETUP and DATA - what to create once, and what to create every time
 *
 *   Scope                 Created                    Use it for
 *   test fixture          for every test             page, fresh test data
 *   worker fixture        once per worker            account, DB connection, server
 *   beforeAll             once per worker per group  simple one-off setup
 *   setup project         once for the whole run     login (see company-style/)
 *
 * "once per worker" is not "once per run": with 3 workers there can be 3 setups.
 * Give each worker its own account (parallelIndex) so tests do not collide.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/13_sharedSetup.spec.ts --project=chromium --workers=2
 */

import { test as base, expect } from '@playwright/test';

let workerSetups = 0; // one copy of this variable in every worker process
let testSetups = 0;

type Account = { username: string };

const test = base.extend<{ cart: string[] }, { account: Account }>({
  // worker fixture: the second list in <...> and { scope: 'worker' }
  account: [
    async ({}, use, workerInfo) => {
      workerSetups++;
      const account = { username: `user-${workerInfo.parallelIndex}` };
      console.log(`create ${account.username}`);
      await use(account);
      console.log(`delete ${account.username}`);
    },
    { scope: 'worker' },
  ],

  // test fixture: a new empty cart for every test
  cart: async ({}, use) => {
    testSetups++;
    await use([]);
  },
});

for (const item of ['Book', 'Pen', 'Bag', 'Lamp']) {
  test(`buy a ${item}`, async ({ account, cart }, testInfo) => {
    cart.push(item);

    expect(cart).toEqual([item]); // nothing left over from other tests
    expect(account.username).toBe(`user-${testInfo.parallelIndex}`);
    expect(workerSetups).toBe(1); // account created once in this worker
    expect(testSetups).toBeGreaterThanOrEqual(1);
    console.log(`${account.username} bought ${item} (cart number ${testSetups} in this worker)`);
  });
}
