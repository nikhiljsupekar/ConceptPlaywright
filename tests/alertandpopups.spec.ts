import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

// Pauses so the run is easy to follow in headed mode.
// DIALOG_WAIT: how long the alert stays open before we accept/dismiss it.
// RESULT_WAIT: how long we linger on the page after the dialog is handled.
const DIALOG_WAIT = 2000;
const RESULT_WAIT = 2000;

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('simple  alert, read message and accept', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('I am an alert box!');
        await page.waitForTimeout(DIALOG_WAIT);
        await dialog.accept();
    });

    await page.locator('#alertBtn').click();
    await page.waitForTimeout(RESULT_WAIT);
});

test('confirmation alert, read message and accept', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Press a button!');
        await page.waitForTimeout(DIALOG_WAIT);
        await dialog.accept();
    });

    await page.locator('#confirmBtn').click();
    await page.waitForTimeout(RESULT_WAIT);
});

test('confirmation alert, read message and dismiss', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Press a button!');
        await page.waitForTimeout(DIALOG_WAIT);
        await dialog.dismiss();
    });

    await page.locator('#confirmBtn').click();
    await page.waitForTimeout(RESULT_WAIT);
});

test('prompt alert, read message and accept', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Please enter your name:');
        expect(dialog.defaultValue()).toBe('Harry Potter');
        await page.waitForTimeout(DIALOG_WAIT);
        await dialog.accept('Shilpa');
    });

    await page.locator('#promptBtn').click();
    await expect(page.locator('#demo')).toHaveText('Hello Shilpa! How are you today?');
    await page.waitForTimeout(RESULT_WAIT);
});
