/**
 * 18 | Labels and Links
 * ------------------------------------------------------------------------
 * ABOUT
 *   Plain labels (Samsung, Real Me, Moto), working laptop links (Apple, Lenovo, Dell) and a list of intentionally broken links. Only href values are checked; no external site is visited.
 *
 * WHAT THE TESTS DO
 *   - Mobile labels: 3 labels with the right text.
 *   - Laptop links point to the right websites.
 *   - Every broken link points to a deadlinkcity error page.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   toHaveText with an array, toHaveAttribute("href"), evaluateAll
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/18_labelsandlinks.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('mobile labels are shown with the right text', async ({ page }) => {

    const labels = page.locator('#mobiles label');

    await spotlight(labels);
    await expect(labels).toHaveCount(3);
    await expect(labels).toHaveText(['Samsung', 'Real Me', 'Moto']);
});

test('laptop links point to the right sites', async ({ page }) => {

    const apple = page.locator('#apple');
    const lenovo = page.locator('#lenovo');
    const dell = page.locator('#dell');

    await spotlight(page.locator('#laptops a'));

    await expect(apple).toHaveAttribute('href', 'https://www.apple.com/');
    await expect(lenovo).toHaveAttribute('href', 'https://www.lenovo.com/');
    await expect(dell).toHaveAttribute('href', 'https://www.dell.com/');
    await expect(page.locator('#laptops a')).toHaveText(['Apple', 'Lenovo', 'Dell']);
});

test('every broken link goes to the deadlinkcity error pages', async ({ page }) => {

    const broken = page.locator('#broken-links a');

    await spotlight(broken);
    expect(await broken.count()).toBeGreaterThan(0);

    for (const href of await broken.evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
        expect(href).toContain('deadlinkcity.com/error-page.asp?e=');
    }

    await expect(broken.first()).toHaveText('Errorcode 400');
});
