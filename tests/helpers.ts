import {Page, Locator, expect} from '@playwright/test';
import {installHighlights} from './highlight';

export const SITE_URL = 'https://testautomationpractice.blogspot.com/';

export async function OpenSite(page: Page) {
    if (process.env.HIGHLIGHT === '1') await installHighlights(page);
    await page.goto(SITE_URL);
    await expect(page).toHaveTitle(/Automation Testing Practice/);
}

/**
 * Headed-run aid (HIGHLIGHT=1 only): scrolls to the element(s), outlines them
 * and pauses so assertions can be seen. No-op otherwise, so CI stays fast.
 */
export async function spotlight(target: Locator, ms = 1500) {
    if (process.env.HIGHLIGHT !== '1') return;
    const restore = await target.evaluateAll((els) => {
        const saved = els.map((el) => {
            const e = el as HTMLElement;
            const prev = [e.style.outline, e.style.backgroundColor];
            e.style.outline = '3px solid #ff2d2d';
            e.style.backgroundColor = 'rgba(255, 235, 59, 0.6)';
            return prev;
        });
        els[0]?.scrollIntoView({ block: 'center' });
        return saved;
    });
    await target.page().waitForTimeout(ms);
    await target.evaluateAll((els, saved) => {
        els.forEach((el, i) => {
            const e = el as HTMLElement;
            e.style.outline = saved[i][0];
            e.style.backgroundColor = saved[i][1];
        });
    }, restore);
}
