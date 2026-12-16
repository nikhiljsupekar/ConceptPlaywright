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
