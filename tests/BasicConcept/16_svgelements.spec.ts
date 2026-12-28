/**
 * 16 | SVG Elements
 * ------------------------------------------------------------------------
 * ABOUT
 *   Three small SVG shapes (red circle, green rectangle, blue triangle). SVG shapes are normal DOM elements, so you can read their attributes.
 *
 * WHAT THE TESTS DO
 *   - Three SVGs on the page, each with a circle, rect and polygon.
 *   - Fill colours are red, green and blue.
 *   - Circle centre (15, 15) and radius 7.
 *   - Each SVG canvas is 30 x 30.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   locators for svg / circle / rect / polygon, toHaveAttribute
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/16_svgelements.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('three SVG shapes are shown', async ({ page }) => {

    const svgs = page.locator('#HTML14 svg');

    await spotlight(svgs);
    await expect(svgs).toHaveCount(3);

    await expect(page.locator('#HTML14 svg circle')).toBeVisible();
    await expect(page.locator('#HTML14 svg rect')).toBeVisible();
    await expect(page.locator('#HTML14 svg polygon')).toBeVisible();
});

test('shapes have the right fill colours', async ({ page }) => {

    const circle = page.locator('#HTML14 svg circle');
    const rect = page.locator('#HTML14 svg rect');
    const polygon = page.locator('#HTML14 svg polygon');

    await spotlight(circle);
    await expect(circle).toHaveAttribute('fill', 'red');

    await spotlight(rect);
    await expect(rect).toHaveAttribute('fill', 'green');

    await spotlight(polygon);
    await expect(polygon).toHaveAttribute('fill', 'blue');
});

test('circle geometry: centre and radius', async ({ page }) => {

    const circle = page.locator('#HTML14 svg circle');

    await expect(circle).toHaveAttribute('cx', '15');
    await expect(circle).toHaveAttribute('cy', '15');
    await expect(circle).toHaveAttribute('r', '7');
});

test('each SVG canvas is 30 x 30', async ({ page }) => {

    const svgs = page.locator('#HTML14 svg');

    for (let i = 0; i < 3; i++) {
        await expect(svgs.nth(i)).toHaveAttribute('width', '30');
        await expect(svgs.nth(i)).toHaveAttribute('height', '30');
    }
});
