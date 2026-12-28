/**
 * 10 | Alerts (JavaScript Dialogs)
 * ------------------------------------------------------------------------
 * ABOUT
 *   The Simple Alert, Confirmation Alert and Prompt Alert buttons. Browser dialogs are not part of the page, so Playwright handles them with a "dialog" event listener.
 *
 * WHAT THE TESTS DO
 *   - Simple alert: read the message and accept.
 *   - Confirmation alert: read the message and accept, then another run that dismisses.
 *   - Prompt alert: read the message and default text, accept with the name "Shilpa" and check the greeting on the page.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   page.once("dialog"), dialog.message / accept / dismiss
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/10_alertandpopups.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('simple  alert, read message and accept', async ({ page }) => {
    let message = '';
    page.once('dialog', async dialog => {
        message = dialog.message();
        await dialog.accept();
    });

    await page.locator('#alertBtn').click();

    // the click only finishes after the dialog is handled, so the message is ready here
    expect(message).toBe('I am an alert box!');
});

test('confirmation alert, read message and accept', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Press a button!');
        await dialog.accept();
    });

    await page.locator('#confirmBtn').click();
    await expect(page.locator('#demo')).toHaveText('You pressed OK!');
});

test('confirmation alert, read message and dismiss', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Press a button!');
        await dialog.dismiss();
    });

    await page.locator('#confirmBtn').click();
    await expect(page.locator('#demo')).toHaveText('You pressed Cancel!');
});

test('prompt alert, read message and accept', async ({ page }) => {
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe('Please enter your name:');
        expect(dialog.defaultValue()).toBe('Harry Potter');
        await dialog.accept('Shilpa');
    });

    await page.locator('#promptBtn').click();
    await expect(page.locator('#demo')).toHaveText('Hello Shilpa! How are you today?');
});
