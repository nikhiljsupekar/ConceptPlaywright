/**
 * 11 | New Tab and Popup Window
 * ------------------------------------------------------------------------
 * ABOUT
 *   The New Tab and Popup Windows buttons open a second page. The test catches the new page the moment it opens and works with it.
 *
 * WHAT THE TESTS DO
 *   - New Tab button opens a second tab with the expected URL.
 *   - Work in the new tab (check its title), close it and return to the original page.
 *   - Popup Windows button opens two popups (selenium.dev and playwright.dev).
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   context.waitForEvent("page"), page.on("popup"), expect.poll, Promise.all, bringToFront
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/11_newtabandpopupwindow.spec.ts --headed
 */

import { test, expect, Page } from '@playwright/test';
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

  // one click opens TWO popups, in no guaranteed order, so collect both
  const popups: Page[] = [];
  page.on('popup', popup => popups.push(popup));

  await page.getByRole('button', { name: 'Popup Windows' }).click();
  await expect.poll(() => popups.length).toBe(2);

  // wait until both have loaded their address, then check them in any order
  await expect
    .poll(() => popups.map(popup => popup.url()).sort().join(' '))
    .toMatch(/playwright\.dev.*selenium\.dev/);

});
