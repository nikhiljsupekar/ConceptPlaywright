/**
 * 04 | Dropdowns (Select)
 * ------------------------------------------------------------------------
 * ABOUT
 *   The Country dropdown (pick one) and the Colors list (pick many) from the Form section.
 *
 * WHAT THE TESTS DO
 *   - Country has the 10 expected options.
 *   - selectOption by value, by label and by index.
 *   - Colors: select two colors, replace the selection, then clear it.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   selectOption (value / label / index), multi-select, toHaveValues
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/04_dropdown.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
})

test.describe('Country (single selecction) dropdown', () => {
    test('has the 10 expected cointries', async ({ page }) => {
        const countries = (await page.locator('#country option').allTextContents()).map(t => t.trim());
        expect(countries).toEqual([
            'United States', 'Canada', 'United Kingdom','Germany', 'France',
            'Australia', 'Japan', 'China','Brazil', 'India']);
    });
});

test('select by Value', async ({ page }) => {
    await page.locator(`//select[@id='country']`).selectOption({ value: 'germany' });
    await expect(page.locator('#country')).toHaveValue('germany');
});

test('select by Label', async ({ page }) => {
    await page.locator(`//select[@id='country']`).selectOption({ label: 'India' });
    await expect(page.locator('#country')).toHaveValue('india');
}); 

test('select by Index', async ({ page }) => {
    await page.locator(`//select[@id='country']`).selectOption({ index: 2 });
    await expect(page.locator('#country')).toHaveValue('uk');
});

test.describe('colors(0multiple selection) dropdown', () => {
    test('select two colors', async ({ page }) => {
        await page.locator('#colors').selectOption(['Red', 'Green']);
        await expect(page.locator('#colors')).toHaveValues(['red', 'green']);
    });

    test ('has 7 options red and green are apperar twice on purpose', async ({ page }) => {
       await expect(page.getByRole('option', { name: 'Red' })).toHaveCount(2);
       await expect(page.getByRole('option', { name: 'Green' })).toHaveCount(2);
       await expect(page.getByRole('option', { name: 'Blue' })).toHaveCount(1);       
    });

    test('replace and clear selection', async ({ page }) => {
        await page.locator('#colors').selectOption(['Red', 'Green']);
        await expect(page.locator('#colors')).toHaveValues(['red', 'green']);
        await page.locator('#colors').selectOption(['Blue']);
        await expect(page.locator('#colors')).toHaveValues(['blue']);
        await page.locator('#colors').selectOption([]);
        await expect(page.locator('#colors')).toHaveValues([]);
    });
});