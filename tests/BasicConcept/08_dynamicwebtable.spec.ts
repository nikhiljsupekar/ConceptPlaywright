/**
 * 08 | Dynamic Web Table
 * ------------------------------------------------------------------------
 * ABOUT
 *   A table whose values and even column order change on every load (a task-manager style table). The test must find data by its header text, not by fixed position.
 *
 * WHAT THE TESTS DO
 *   - Verify the table has 1 header row and 4 data rows.
 *   - Find the CPU column from the header, then read the CPU load of the Chrome row.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   finding a column by header text, row loop, spotlight highlight
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/08_dynamicwebtable.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('verify chrome cpu load in dynamic table', async ({ page }) => {

    const dynamictab= page.locator('#taskTable');
    await expect (dynamictab).toBeVisible();

    // all rows = 1 header row + 4 data rows
    const allRows = await dynamictab.locator('tr').all();
    console.log("number of rows in the table", allRows.length);
    expect(allRows).toHaveLength(5);

    // read only the body rows (the header row has <th> cells, no <td>)
    const rows = await dynamictab.locator('tbody tr').all();
    expect(rows).toHaveLength(4);

    // column order can change between loads, so find the CPU column from the header text
    const headers = await dynamictab.locator('thead th').allInnerTexts();
    const cpuCol = headers.findIndex((h) => h.includes('CPU'));
    expect(cpuCol, 'CPU column found in header').toBeGreaterThanOrEqual(0);

    // find the Chrome process and read its CPU load
    let cpuload = '';
    for (const row of rows) {
        const processName = await row.locator('td').nth(0).innerText();
        if (processName === "Chrome") {
            cpuload = await row.locator('td').nth(cpuCol).innerText();
            console.log("CPU load of chrome", cpuload);
            await spotlight(row, 2500);
            break;
        }
    }

    expect(cpuload).toMatch(/^\d+(\.\d+)?%$/);

});

