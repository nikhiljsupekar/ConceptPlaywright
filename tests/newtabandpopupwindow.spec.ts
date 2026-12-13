import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL,spotlightTitle} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('New tab button open second tab', async ({ page, context }) => {

 const[newTab] = await Promise.all([
      context.waitForEvent('page'),

    page.getByRole('button', { name: 'New Tab' }).click(),
 ]);

  await newTab.waitForLoadState();

  await expect(newTab).toHaveURL(/pavantestingtools\.com/);

});

test('work in the new tab and return to the original', async ({ page, context }) => {
 const[newTab] = await Promise.all([
      context.waitForEvent('page'),

    page.getByRole('button', { name: 'New Tab' }).click(),
 ]);
  await newTab.waitForLoadState();
  await newTab.bringToFront();
  await spotlightTitle(newTab);
  await expect(newTab).toHaveTitle('SDET-QA Blog');
  await newTab.close();

  await page.bringToFront();

  await expect(page).toHaveURL(SITE_URL)

});

test('popup window', async ({ page }) => {

  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('button', { name: 'Popup Windows' }).click(),
  ]);

  await popup.waitForLoadState();
  await expect(popup).toHaveURL(/selenium\.dev/);

});
