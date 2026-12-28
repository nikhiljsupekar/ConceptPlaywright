/** API creates the data, the UI is used only for what we want to test. */
import { test, expect } from '../src/fixtures';

test('manager approves a leave', { tag: '@smoke' }, async ({ leave, pageAs, apiAs }) => {
  const page = await pageAs('manager');
  await page.goto('/');

  // find OUR row: other tests are adding rows at the same time
  const row = page.getByRole('listitem').filter({ hasText: leave.reason });
  await row.getByRole('button', { name: 'Approve' }).click();
  await expect(row).toContainText('Approved');

  // confirm in the back end too
  const api = await apiAs('employee');
  const mine = await (await api.get('/api/leaves')).json();
  expect(mine).toContainEqual(expect.objectContaining({ id: leave.id, status: 'Approved' }));
});

test('admin sees the leave but cannot approve it', { tag: '@regression' }, async ({ leave, pageAs }) => {
  const page = await pageAs('admin');
  await page.goto('/');

  const row = page.getByRole('listitem').filter({ hasText: leave.reason });
  await expect(row).toContainText('Pending');
  await expect(row.getByRole('button', { name: 'Approve' })).toBeHidden();
});
