/**
 * 15 | Slider (Price Range)
 * ------------------------------------------------------------------------
 * ABOUT
 *   A jQuery UI range slider with a Min and a Max handle ($75 - $300). It can be moved with the keyboard or by dragging with the mouse.
 *
 * WHAT THE TESTS DO
 *   - Initial range is $75 - $300 with two handles; the value field is read-only.
 *   - Focus the Min handle and press ArrowRight 10 times ($85 - $300).
 *   - Focus the Max handle and press ArrowLeft 10 times ($75 - $290).
 *   - Drag the Min handle with the mouse.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   focus + keyboard.press, mouse drag, toHaveValue, not.toBeEditable
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/15_slider.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL,spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
})

const handles= (page:import('@playwright/test').Page)=>page.locator('#slider-range span');


test('initial rang ',async ({ page }) => {

 await spotlight(page.locator('#amount'));
 await expect(page.locator('#amount')).toHaveValue('$75 - $300');

 await spotlight(handles(page));
 await expect(handles(page)).toHaveCount(2);
 await expect(page.locator('#amount')).not.toBeEditable();

});

test('move handle to MIN handle ', async ({ page }) => {

   const minhandle= handles(page).first();
   await spotlight(minhandle);
   await minhandle.focus();

   for (let i=0;i<10;i++) await page.keyboard.press('ArrowRight');

   await spotlight(page.locator('#amount'));
   await expect(page.locator('#amount')).toHaveValue('$85 - $300');

});

test('move handle to max handle ', async ({ page }) => {

   const maxhandle= handles(page).last();
   await spotlight(maxhandle);
   await maxhandle.focus();

   for (let i=0;i<10;i++) await page.keyboard.press('ArrowLeft');

   await spotlight(page.locator('#amount'));
   await expect(page.locator('#amount')).toHaveValue('$75 - $290');

});

test('drag the Min with mouse',async ({ page }) => {

    await handles(page).first().scrollIntoViewIfNeeded();

    const box = (await handles(page).first().boundingBox())!;

    const startX=box.x + box.width/2;

     const startY=box.y + box.height/2;

     await page.mouse.move(startX,startY);
     await page.mouse.down();
     await page.mouse.move(startX+1, startY,{steps :5 });
     await page.mouse.up();

     await expect(page.locator('#amount')).not.toHaveValue('$75 - $300');


});