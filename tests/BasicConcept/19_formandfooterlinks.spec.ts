/**
 * 19 | Form and Footer Links
 * ------------------------------------------------------------------------
 * ABOUT
 *   The complete Form section (text fields, gender, days, country) used together, plus the Footer Links widget at the bottom of the page.
 *
 * WHAT THE TESTS DO
 *   - Fill the name, email, phone and address fields.
 *   - Gender radio and Days checkboxes.
 *   - Select a country from the dropdown (by value and by label).
 *   - Footer links: Home, Hidden Elements & AJAX and Download Files have the right href.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   fill, check / uncheck, selectOption, getByRole("link"), toHaveAttribute
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/19_formandfooterlinks.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('fill the text fields of the form', async ({ page }) => {

    const name = page.locator('#name');
    const email = page.locator('#email');
    const phone = page.locator('#phone');
    const address = page.locator('#textarea');

    await name.fill('Nikhil');
    await email.fill('nikhil@example.com');
    await phone.fill('9876543210');
    await address.fill('Pune, India');

    await spotlight(page.locator('#name, #email, #phone, #textarea'));

    await expect(name).toHaveValue('Nikhil');
    await expect(email).toHaveValue('nikhil@example.com');
    await expect(phone).toHaveValue('9876543210');
    await expect(address).toHaveValue('Pune, India');
});

test('gender radio and days checkboxes', async ({ page }) => {

    const male = page.locator('#male');
    const female = page.locator('#female');

    await male.check();
    await expect(male).toBeChecked();
    await expect(female).not.toBeChecked();

    // radios in one group: picking Female un-picks Male
    await female.check();
    await expect(female).toBeChecked();
    await expect(male).not.toBeChecked();
    await spotlight(female);

    const sunday = page.locator('#sunday');
    const monday = page.locator('#monday');

    await sunday.check();
    await monday.check();
    await expect(sunday).toBeChecked();
    await expect(monday).toBeChecked();
    await spotlight(page.locator('#sunday, #monday'));

    await sunday.uncheck();
    await expect(sunday).not.toBeChecked();
    await expect(monday).toBeChecked();
});

test('select a country from the dropdown', async ({ page }) => {

    const country = page.locator('#country');

    await country.selectOption('india');
    await spotlight(country);
    await expect(country).toHaveValue('india');

    await country.selectOption({ label: 'Japan' });
    await expect(country).toHaveValue('japan');
});

test('footer links are present with correct targets', async ({ page }) => {

    const links = page.locator('#PageList1 a');

    await spotlight(links);
    await expect(links.first()).toBeVisible();

    await expect(page.locator('#PageList1').getByRole('link', {name: 'Home'}))
        .toHaveAttribute('href', /testautomationpractice\.blogspot\.com/);
    await expect(page.locator('#PageList1').getByRole('link', {name: 'Hidden Elements & AJAX'}))
        .toHaveAttribute('href', /gui-elements-ajax-hidden/);
    await expect(page.locator('#PageList1').getByRole('link', {name: 'Download Files'}))
        .toHaveAttribute('href', /download-files/);
});
