/**
 * 01 | Page Overview
 * ------------------------------------------------------------------------
 * ABOUT
 *   A "smoke test" of the whole practice page. Before testing individual widgets, it proves the site loads correctly and that every widget section is on the page.
 *
 * WHAT THE TESTS DO
 *   - Page title, URL, main heading and the tagline are correct.
 *   - Every widget section (tables, alerts, slider, SVG, form ...) is visible.
 *   - Top navigation: Home and PlaywrightPractice links exist, and clicking PlaywrightPractice opens that page.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   toHaveTitle, toHaveURL, getByRole, toBeVisible
 *
 * RUN IT
 *   npx playwright test tests/01_Page_Overview.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('Verify the page title,URL and Main heading ', async ({ page }) => {
 await page.waitForTimeout(2000);
 await expect(page).toHaveTitle(/Automation Testing Practice/);
 await page.waitForTimeout(2000);
 await expect(page).toHaveURL(SITE_URL);
 await page.waitForTimeout(2000);
 await expect(page.getByRole('heading', { name: 'Automation Testing Practice' })).toBeVisible();
 await page.waitForTimeout(2000);
 await expect(page.getByText('For Selenium, Cypress & Playwright')).toBeVisible();
 await page.waitForTimeout(3000);
});

test('every widget section should be visible on the page', async ({ page }) => {
    const sections= [
        'Upload Files',
        'Static Web Table',
        'Dynamic Web Table',
        'Pagination Web Table',
        'Dynamic Button',
        'Alerts & Popups',
        'Mouse Hover',
        'Double Click',
        'Drag and Drop',
        'Slider',
        'SVG Elements',
        'Scrolling DropDown',
        'Labels And Links',
        'ShadowDOM'
    ];
     for (const name of sections) {
        const heading = page.getByRole('heading', { name: name, exact: true });
        await heading.scrollIntoViewIfNeeded();
        await expect(heading, `section "${name}"`).toBeVisible();
        await heading.evaluate(el => {
            el.style.outline = '4px solid red';
            el.style.backgroundColor = 'yellow';
        });
        await page.waitForTimeout(1500);
        await heading.evaluate(el => {
            el.style.outline = '';
            el.style.backgroundColor = '';
        });
    }
});

test('top navigation links', async ({ page }) => {
    const nav=page.locator('#PageList2');
    await expect(nav.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'PlaywrightPractice'})).toHaveAttribute('href', /playwrightpractice.html/);
    await page.waitForTimeout(2000);
    await nav.getByRole('link', { name: 'PlaywrightPractice' }).click();
    await expect(page).toHaveURL(/playwrightpractice.html/);
    await page.waitForTimeout(3000);
});