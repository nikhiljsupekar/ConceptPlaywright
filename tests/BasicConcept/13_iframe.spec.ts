/**
 * 13 | iFrame
 * ------------------------------------------------------------------------
 * ABOUT
 *   An iframe is a web page embedded inside another page. Normal locators cannot see inside it, so Playwright uses frameLocator. This file uses the Rahul Shetty practice page.
 *
 * WHAT THE TESTS DO
 *   - The <iframe> element exists with the expected name and src.
 *   - frameLocator: read the headings inside the iframe.
 *   - Navigation links (Home, Courses, All Access Plan, Mentorship) exist inside the iframe.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   page.frameLocator, toBeAttached, toHaveAttribute
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/13_iframe.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {spotlight} from './helpers';

test.setTimeout(90000);

const Page_url= 'https://rahulshettyacademy.com/AutomationPractice/';

const Iframe_Id='#courses-iframe';


test.beforeEach(async ({ page }) => {
    await page.goto(Page_url)
    await expect(page.getByRole('heading', { name: 'Practice Page' })).toBeVisible();

});

//const courses = page.framelocator(Iframe_Id);

test('the <iframe> element exists on page ', async ({ page }) => {

    const iframe= page.locator(Iframe_Id);

    await spotlight(iframe);
    await expect(iframe).toBeAttached();
    await expect(iframe).toHaveAttribute('name','iframe-name');
    await expect(iframe).toHaveAttribute('src','https://legacy.rahulshettyacademy.com/');

});

test('framelocator: read inside it',async ({ page }) => {

     const frame = page.frameLocator(Iframe_Id);

     const academy = frame.getByRole('heading',{name:/An Academy to Learn/});
     await expect(academy).toBeVisible();
     await spotlight(academy);

     const featured = frame.getByRole('heading',{name: 'Featured Courses'});
     await expect(featured).toBeVisible();
     await spotlight(featured);
});

test('Navigation links inside iframe',async ({ page }) => {
     
    const frame = page.frameLocator(Iframe_Id);

    for (const name of ['Home','Courses','All Access Plan','Mentorship'])
    {
        const link = frame.getByRole('link',{name : new RegExp(`\\b${name}$`,'i')}).first();
        await expect(link).toBeAttached();
        await spotlight(link, 800);
    }
});
