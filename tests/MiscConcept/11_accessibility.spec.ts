/**
 * ACCESSIBILITY TESTING - @axe-core/playwright
 *
 * What is it?
 *   axe scans the page for problems that block people using screen readers or a
 *   keyboard: missing labels, missing alt text, weak colour contrast.
 *   An automatic scan finds only some problems. It does not replace a manual check.
 *
 * Install (already in package.json):
 *   npm install -D @axe-core/playwright
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/11_accessibility.spec.ts --project=chromium
 */

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const html = (body: string) =>
  `<!doctype html><html lang="en"><head><title>Demo</title></head><body><main><h1>Demo</h1>${body}</main></body></html>`;

test('finds problems in a bad page', async ({ page }) => {
  await page.setContent(html('<img src="logo.png"><input type="text">'));

  const results = await new AxeBuilder({ page }).analyze();
  const ids = results.violations.map(v => v.id);

  expect(ids).toContain('image-alt'); // image has no description
  expect(ids).toContain('label'); // input has no label
});

test('a fixed page has no violations', async ({ page }) => {
  await page.setContent(html('<img src="logo.png" alt="Company logo"><label>Name <input type="text"></label>'));

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('scan a real login page (WCAG A and AA)', async ({ page }, testInfo) => {
  await page.goto('https://www.saucedemo.com');

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  results.violations.forEach(v => console.log(`${v.impact}: ${v.help}`));

  // start strict only on the worst level, then tighten over time
  expect(results.violations.filter(v => v.impact === 'critical')).toEqual([]);
});
