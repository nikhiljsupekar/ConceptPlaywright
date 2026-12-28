/**
 * 09 | Pagination Web Table
 * ------------------------------------------------------------------------
 * ABOUT
 *   A product table split into pages (5 products per page, 4 page links). Practice for walking through pages to collect all data.
 *
 * WHAT THE TESTS DO
 *   - Page 1 shows products 1-5.
 *   - There are 4 pagination links; click page 2.
 *   - Read all 20 products across all pages.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   clicking pagination links, looping over pages, collecting data into an array
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/09_paginationwebtable.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(180000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
})

const names =(page: import('@playwright/test').Page)=>
    page.locator('#productTable tbody tr td:nth-child(2)');

const ids= (page: import('@playwright/test').Page)=>
    page.locator('#productTable tbody tr td:nth-child(1)');

test('page 1 shows product 1-5', async ({ page }) => {

    await spotlight(page.locator('#productTable thead th'));
    await expect(page.locator('#productTable thead th')).toHaveText(['ID','Name','Price','Select']);

    await spotlight(page.locator('#productTable tbody tr'));
    await expect(page.locator('#productTable tbody tr')).toHaveCount(5);

    await spotlight(ids(page));
    await expect(ids(page)).toHaveText(['1','2','3','4','5']);

    await spotlight(names(page).first());
    await expect(names(page).first()).toHaveText('Smartphone');

});

test('there are 4 pagination links',async ({ page }) => {

    await spotlight(page.locator('#pagination li a'));
    await expect(page.locator('#pagination li a')).toHaveText(['1','2','3','4']);

});

test('click page 2',  async ({ page }) => {
    await page.getByRole('link', { name: '2', exact: true }).click();

    await spotlight(ids(page));
    await expect(ids(page)).toHaveText(['6','7','8','9','10']);

    await expect(names(page)).toHaveCount(5);

    await spotlight(names(page).last());
    await expect(names(page).last()).toContainText('Digital Camera')
});

test('read all 20 products across all products', async ({ page }) => {

    const all1 :{id: string ; name:string; price:string}[]=[];

    const pagecount= await page.locator('#pagination li a').count();
    expect(pagecount).toBe(4);

    for ( let i=0; i<pagecount;i++)
    {
        await page.locator('#pagination li a').nth(i).click();
        await expect(ids(page).first()).toHaveText(String(i*5+1));

        await spotlight(page.locator('#productTable tbody tr'), 2000);

        for (const row of await page.locator('#productTable tbody tr').all()){

            const [id,name, price]= await row.locator('td').allTextContents();

            all1.push({id, name,price});

        }

    }
     console.table(all1);
     await expect(all1).toHaveLength(20);


});
