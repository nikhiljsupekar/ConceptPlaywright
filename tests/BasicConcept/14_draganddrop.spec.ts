/**
 * 14 | Drag and Drop
 * ------------------------------------------------------------------------
 * ABOUT
 *   A box labelled "Drag me to my target" that is dragged onto a "Drop here" target (a jQuery UI widget).
 *
 * WHAT THE TESTS DO
 *   - Both boxes show their start text.
 *   - dragTo() drops the box and the target shows "Dropped!".
 *   - The same drag done by hand with the mouse (down, move in steps, up).
 *   - The dragged box ends up in a different position.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   locator.dragTo, mouse.down / move / up, boundingBox
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/14_draganddrop.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

const source = (page: import('@playwright/test').Page) => page.locator('#draggable');
const target = (page: import('@playwright/test').Page) => page.locator('#droppable');

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('drag and drop boxes show their start text', async ({ page }) => {

    await spotlight(source(page));
    await expect(source(page)).toHaveText('Drag me to my target');

    await spotlight(target(page));
    await expect(target(page)).toHaveText('Drop here');
});

test('drag the box onto the target', async ({ page }) => {

    await source(page).scrollIntoViewIfNeeded();
    await source(page).dragTo(target(page));

    await spotlight(target(page));
    await expect(target(page)).toHaveText('Dropped!');
});

test('drag with the mouse and the target is highlighted', async ({ page }) => {

    await source(page).scrollIntoViewIfNeeded();

    const from = (await source(page).boundingBox())!;
    const to = (await target(page).boundingBox())!;

    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {steps: 15});
    await page.mouse.up();

    await expect(target(page)).toHaveClass(/ui-state-highlight/);
    await expect(target(page)).toHaveText('Dropped!');
});

test('the dragged box moves from its original position', async ({ page }) => {

    await source(page).scrollIntoViewIfNeeded();
    const before = (await source(page).boundingBox())!;

    await source(page).dragTo(target(page));

    const after = (await source(page).boundingBox())!;
    expect(after.x !== before.x || after.y !== before.y).toBeTruthy();
});
