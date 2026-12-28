/**
 * CUSTOM FIXTURES + PAGE OBJECT MODEL
 *
 * Compare with 04_roleBasedPromises.spec.ts: the same workflow, but the context
 * setup moved to fixtures.ts and the locators moved to pages.ts.
 * The test now reads like the business steps.
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/07_fixturesAndPOM.spec.ts --project=chromium --headed
 */

import { test, expect } from './fixtures';

test('leave is applied, approved and visible to admin', async ({ employee, manager, admin }) => {
  await employee.applyLeave('Family function');

  await manager.refresh();
  await manager.approveFirst();
  await expect(manager.leaves).toContainText('Approved');

  await admin.refresh();
  await expect(admin.leaves).toContainText('Family function - Approved');
});

test('only the requested role is created', async ({ manager }) => {
  await expect(manager.title).toHaveText('Manager Dashboard');
});
