/**
 * SETUP PROJECT: log in once per role, by API, and save the sessions.
 * Every other test depends on this project and reuses the files.
 */
import { test as setup, expect } from '@playwright/test';
import { authFile, password, ROLES } from '../src/users';

for (const role of ROLES) {
  setup(`log in as ${role}`, async ({ request }) => {
    const response = await request.post('/api/login', {
      data: { username: role, password: password(role) },
    });
    expect(response.status()).toBe(200);
    await request.storageState({ path: authFile(role) });
  });
}
