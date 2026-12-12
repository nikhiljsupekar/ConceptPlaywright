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
