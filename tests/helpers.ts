import {Page, expect} from '@playwright/test';
import {installHighlights} from './highlight';

export const SITE_URL = 'https://testautomationpractice.blogspot.com/';

export async function OpenSite(page: Page) {
    if (process.env.HIGHLIGHT === '1') await installHighlights(page);
    await page.goto(SITE_URL);
    await expect(page).toHaveTitle(/Automation Testing Practice/);
}
