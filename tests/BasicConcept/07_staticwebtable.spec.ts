/**
 * 07 | Static Web Table
 * ------------------------------------------------------------------------
 * ABOUT
 *   The BookName / Author / Subject / Price table whose content never changes. Practice for reading rows, columns and cells.
 *
 * WHAT THE TESTS DO
 *   - Structure: 4 columns and 6 data rows.
 *   - Read one cell (row 3, column 1) and the whole table column by column.
 *   - Find all books written by a given author.
 *   - Total price of all books, and the most / least expensive book.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   locator chaining, allInnerTexts, loops, simple calculations on table data
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/07_staticwebtable.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('table struture 4 column and 6 data rows',async ({ page }) => {

const statictab= page.locator(`table[name="BookTable"]`);

const headers = statictab.locator('th');
await expect(headers).toHaveText(['BookName','Author','Subject','Price']);
await spotlight(headers);

const allRows = statictab.locator('tr');
await expect(allRows).toHaveCount(7);
await spotlight(allRows);

const dataRows = allRows.filter({has:page.locator('td')});
await expect(dataRows).toHaveCount(6);
await spotlight(dataRows);

});


test('read a specific cell (row 3, column 1)', async ({ page }) => {

    const cell = page.locator('table[name="BookTable"] tr').nth(3).locator('td').nth(0);
    await expect(cell).toHaveText('Learn JS');
    await spotlight(cell, 2500);

});

test('read whole table column by column', async ({ page }) => {

    const statictab= page.locator(`table[name="BookTable"]`);

    const names= await statictab.locator('td:nth-child(1)').allTextContents();
     const auth= await statictab.locator('td:nth-child(2)').allTextContents();

      const sub= await statictab.locator('td:nth-child(3)').allTextContents();

       const pric= (await statictab.locator('td:nth-child(4)').allTextContents()).map(Number);

 console.table({names,auth,sub,pric});

});

test('find the books written by a given author', async ({ page }) => {
  const table = page.locator('table[name="BookTable"]');

  // keep only the rows whose Author cell is exactly "Mukesh", then read the BookName cell
  const byMukesh = await table
    .locator('tr')
    .filter({ has: page.locator('td:nth-child(2)', { hasText: /^Mukesh$/ }) })
    .locator('td:nth-child(1)')
    .allTextContents();
  expect(byMukesh).toEqual(['Learn Java', 'Master In Selenium']);

  const byAmit = await table
    .locator('tr')
    .filter({ has: page.locator('td:nth-child(2)', { hasText: /^Amit$/ }) })
    .locator('td:nth-child(1)')
    .allTextContents();
  expect(byAmit).toEqual(['Learn Selenium', 'Master In JS']);
});

test('total price of all books', async ({ page }) => {
  const prices = (await page.locator('table[name="BookTable"] td:nth-child(4)').allTextContents()).map(Number);

  expect(prices).toEqual([300, 500, 300, 3000, 2000, 1000]);
  expect(prices.reduce((sum, p) => sum + p, 0)).toBe(7100);
});

test('most and least expensive book', async ({ page }) => {
  const table = page.locator('table[name="BookTable"]');
  const names  = await table.locator('td:nth-child(1)').allTextContents();
  const prices = (await table.locator('td:nth-child(4)').allTextContents()).map(Number);

  const highest = Math.max(...prices);
  const lowest  = Math.min(...prices);

  // names and prices are in the same order, so the same index points to the same book
  expect(names[prices.indexOf(highest)]).toBe('Master In Selenium');
  expect(highest).toBe(3000);
  expect(lowest).toBe(300);
});

