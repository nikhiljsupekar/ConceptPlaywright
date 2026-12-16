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