import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
})

test.describe('Date picker 1 (mm/dd/yyyy) format', () => {
    test('popup calendar and select date', async ({ page }) => {
        await page.locator('#datepicker').click();
        await page.locator('.ui-datepicker-calendar td a').first().click();
        await expect(page.locator('#datepicker')).toBeVisible();
    });

   test('pick the 15th of current month', async ({ page }) => {
      const now= new Date();
      const nm=String(now.getMonth()+1).padStart(2,'0');

      await page.locator('#datepicker').click();
      await page.locator(`.ui-datepicker-calendar`).getByRole('link', { name: '15' }).click();
      await expect(page.locator('#datepicker')).toHaveValue(`${nm}/15/${now.getFullYear()}`);
    });
 
    test('navigate to next month using the arrow keys', async ({ page }) => {
        const next= new Date();
        next.setDate(1);
        next.setMonth(next.getMonth()+1);
        const nm=String(next.getMonth()+1).padStart(2,'0');

        await page.locator('#datepicker').click();
        await page.getByTitle('Next').click();
        await page.locator(`.ui-datepicker-calendar`).getByRole('link', { name: '10'}).click();
        await expect(page.locator('#datepicker')).toHaveValue(`${nm}/10/${next.getFullYear()}`);

    });

    test('test a data directly in the input field', async ({ page }) => {
        await page.locator('#datepicker').fill('12/25/2024');
        await expect(page.locator('#datepicker')).toHaveValue('12/25/2024');
    });

    test.describe('Date picker 2 (dd/mm/yyyy) format', () => {
        test('choose month,year, day from the popup calendar', async ({ page }) => {
            await page.locator(`#txtDate`).click();

            await page.locator(`.ui-datepicker-year`).selectOption('2030');
            await page.locator(`.ui-datepicker-month`).selectOption({ value: '2' }); // November is 10 (0-based index)
            await page.locator(`.ui-datepicker-calendar`).getByRole('link', { name: '25' }).click();
            await expect(page.locator('#txtDate')).toHaveValue('25/03/2030');
        });

    });

    test.describe('Date Range picker', () => {  
        test('select a date range', async ({ page }) => {

            await page.locator('#start-date').fill('2025-01-01');
            await page.locator('#end-date').fill('2025-01-15');
            await page.locator('button.submit-btn').click();

            await expect(page.locator('#result')).toHaveText('You selected a range of 14 days.');

        });
    });
});