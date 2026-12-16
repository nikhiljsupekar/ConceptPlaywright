/**
 * 02 | Form: Text Fields
 * ------------------------------------------------------------------------
 * ABOUT
 *   Typing into the Name, Email and Phone inputs of the Form section and checking the input rules (placeholders, max length).
 *
 * WHAT THE TESTS DO
 *   - fill() name, email and phone, then read the values back.
 *   - Each field has the expected placeholder and maxlength attribute.
 *   - Typing more than maxlength is cut off by the browser.
 *   - Clear the fields and enter new values.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   fill, clear, inputValue, toHaveValue, toHaveAttribute
 *
 * RUN IT
 *   npx playwright test tests/02_form_text_fields.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

   test('fill name, email and phone', async ({ page }) => {
    await page.getByPlaceholder('Enter Name').fill('John Doe');
    await page.getByPlaceholder('Enter Email').fill('john.doe@example.com');
    await page.getByPlaceholder('Enter Phone').fill('1234567890');

    await expect(page.locator('#name')).toHaveValue('John Doe');
    await expect(page.locator('#email')).toHaveValue('john.doe@example.com');   
    await expect(page.locator('#phone')).toHaveValue('1234567890');
    
    });

    test('fields have expected placeholder and maxlenght', async ({ page }) => {
        await expect(page.locator('#name')).toHaveAttribute('maxlength', '15');
        await expect(page.locator('#email')).toHaveAttribute('maxlength', '25');
        await expect(page.locator('#phone')).toHaveAttribute('maxlength', '10');

    });

    test('typing max lengh would bypass', async ({ page }) => {
        await page.locator('#name').pressSequentially('This name is too longtttttttttttttttyhvhvhvhv');
        await expect(page.locator('#name')).toHaveValue('This name is to');

        await page.locator('#phone').pressSequentially('12345678987765433455');
        await expect(page.locator('#phone')).toHaveValue('1234567898');
    });


    test('clear the fields and re-enter values ', async ({ page }) => {
        const name =page.locator('#name');
        await name.fill('John Doe');
        await expect(name).toHaveValue('John Doe');
        await page.waitForTimeout(2000);
        await name.clear();
        await expect(name).toBeEmpty();
        await page.waitForTimeout(2000);
        await name.fill('Jane Smith');
        await expect(name).toHaveValue('Jane Smith');
        await page.waitForTimeout(3000);
    })
        