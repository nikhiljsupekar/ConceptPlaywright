/** Page Object Model: locators and actions of each screen live in one class. */

import { Locator, Page } from '@playwright/test';
import { APP_URL } from './roleApp';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async loginAs(user: string) {
    await this.page.goto(APP_URL);
    await this.page.getByPlaceholder('Username').fill(user);
    await this.page.getByPlaceholder('Password').fill(`${user}123`);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}

export class DashboardPage {
  readonly title: Locator;
  readonly leaves: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { level: 1 });
    this.leaves = page.getByRole('listitem');
  }

  async applyLeave(reason: string) {
    await this.page.getByPlaceholder('Reason').fill(reason);
    await this.page.getByRole('button', { name: 'Apply leave' }).click();
  }

  async refresh() {
    await this.page.getByRole('button', { name: 'Refresh' }).click();
  }

  async approveFirst() {
    await this.page.getByRole('button', { name: 'Approve' }).first().click();
  }
}
