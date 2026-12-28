/** DATA DRIVEN: one test per row of data/access-rules.json */
import { test, expect } from '../src/fixtures';
import { Role } from '../src/users';
import rules from '../data/access-rules.json';

for (const { role, action, expected } of rules) {
  test(`${role} cannot ${action}`, { tag: '@regression' }, async ({ apiAs, leave }) => {
    const api = await apiAs(role as Role);
    const response =
      action === 'approve a leave'
        ? await api.post(`/api/leaves/${leave.id}/approve`)
        : await api.post('/api/leaves', { data: { reason: 'Not allowed' } });

    expect(response.status()).toBe(expected);
  });
}

test('a visitor without login is rejected', { tag: '@smoke' }, async ({ request }) => {
  expect((await request.get('/api/leaves')).status()).toBe(401);
});
