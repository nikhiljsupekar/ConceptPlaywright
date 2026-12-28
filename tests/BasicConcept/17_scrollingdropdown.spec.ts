/**
 * 17 | Scrolling Dropdown
 * ------------------------------------------------------------------------
 * ABOUT
 *   A custom dropdown (not a <select>) built from a text box and a scrollable list of 100 items. It is hidden until the box is clicked.
 *
 * WHAT THE TESTS DO
 *   - Hidden at first; clicking the box shows 100 items.
 *   - Select the first item.
 *   - Scroll down and select the last item (Item 100).
 *   - The list closes after choosing an item.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   scrollIntoViewIfNeeded, toBeInViewport, filter({hasText}), toBeHidden
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/17_scrollingdropdown.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

const combo = (page: import('@playwright/test').Page) => page.locator('#comboBox');
const dropdown = (page: import('@playwright/test').Page) => page.locator('#dropdown');
const options = (page: import('@playwright/test').Page) => page.locator('#dropdown .option');

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('dropdown is hidden until the box is clicked', async ({ page }) => {

    await expect(dropdown(page)).toBeHidden();

    await combo(page).click();
    await spotlight(combo(page));

    await expect(dropdown(page)).toBeVisible();
    await expect(options(page)).toHaveCount(100);
});

test('select the first item', async ({ page }) => {

    await combo(page).click();
    await options(page).filter({ hasText: /^Item 1$/ }).click();

    await spotlight(combo(page));
    await expect(combo(page)).toHaveValue('Item 1');
});

test('scroll down the list and select the last item', async ({ page }) => {

    await combo(page).click();

    const last = options(page).filter({ hasText: /^Item 100$/ });
    await last.scrollIntoViewIfNeeded();
    await spotlight(last);
    await expect(last).toBeInViewport();

    await last.click();
    await expect(combo(page)).toHaveValue('Item 100');
});

test('dropdown closes after choosing an item', async ({ page }) => {

    await combo(page).click();
    await expect(dropdown(page)).toBeVisible();

    await options(page).filter({ hasText: /^Item 50$/ }).scrollIntoViewIfNeeded();
    await options(page).filter({ hasText: /^Item 50$/ }).click();

    await expect(combo(page)).toHaveValue('Item 50');
    await expect(dropdown(page)).toBeHidden();
});
