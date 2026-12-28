/**
 * 12 | Mouse Hover and Double Click
 * ------------------------------------------------------------------------
 * ABOUT
 *   Mouse actions beyond a normal click: a "Point Me" menu that opens only on hover, and a Copy Text button that needs a double click.
 *
 * WHAT THE TESTS DO
 *   - The Mobiles and Laptops links are hidden; hovering over Point Me makes them visible.
 *   - Hover, then click the Laptops link.
 *   - Double click Copy Text and "Hello World!" is copied from the first field to the second.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   hover, click, dblclick
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/12_Mousehover.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test.describe('Mouse hover buttons', () => {
    test('dropdon verify by hovering', async ({page}) => {


        const mobile= page.getByRole('link',{name: 'Mobiles'});
        const laptop= page.getByRole('link',{name: 'Laptops'});

        await expect(mobile).toBeHidden();
        await expect(laptop).toBeHidden();

        await page.getByRole('button',{name: 'Point Me'}).hover();

          await expect(mobile).toBeVisible();
          await expect(laptop).toBeVisible();

    });

    test('hover click ', async ({page}) => {

         await page.getByRole('button',{name: 'Point Me'}).hover();
        await page.getByRole('link',{name: 'Laptops'}).click();


        await expect(page).toHaveURL(/#$/);

    });
});

test.describe('Double click', () => {

    test('double click copy', async ({page}) => {

        await expect(page.locator('#field1')).toHaveValue('Hello World!');
        await expect(page.locator('#field2')).toBeEmpty();

        await page.getByRole('button', { name: 'Copy Text' }).dblclick();

        await expect(page.locator('#field2')).toHaveValue('Hello World!');

    });
});
