import { test as base, expect, APIRequestContext, Page } from '@playwright/test';
import { randomUUID } from 'crypto';
import { authFile, Role } from './users';

type Leave = { id: string; reason: string; status: string };

type Fixtures = {
  apiAs: (role: Role) => Promise<APIRequestContext>;
  pageAs: (role: Role) => Promise<Page>;
  leave: Leave;
};

export const test = base.extend<Fixtures>({
  // API client that is already logged in as the role
  apiAs: async ({ playwright, baseURL }, use) => {
    const created: APIRequestContext[] = [];
    await use(async role => {
      const api = await playwright.request.newContext({ baseURL, storageState: authFile(role) });
      created.push(api);
      return api;
    });
    await Promise.all(created.map(api => api.dispose()));
  },

  // browser page that is already logged in as the role
  pageAs: async ({ browser }, use) => {
    const pages: Page[] = [];
    await use(async role => {
      const page = await browser.newPage({ storageState: authFile(role) });
      pages.push(page);
      return page;
    });
    await Promise.all(pages.map(page => page.context().close()));
  },

  // test data: created by API before the test, deleted after it, unique per test
  leave: async ({ apiAs }, use) => {
    const api = await apiAs('employee');
    const response = await api.post('/api/leaves', { data: { reason: `Leave ${randomUUID()}` } });
    expect(response.status()).toBe(201);
    const leave: Leave = await response.json();

    await use(leave);

    expect((await api.delete(`/api/leaves/${leave.id}`)).status()).toBe(204);
  },
});

export { expect };
