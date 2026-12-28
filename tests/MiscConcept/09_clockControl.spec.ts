/**
 * CLOCK CONTROL - page.clock
 *
 * What is it?
 *   Playwright replaces the browser's clock, so you choose the date and jump
 *   forward in time. A 15 minute session timeout is tested in seconds.
 *
 *   clock.install()          take control of the clock (before the page loads)
 *   clock.fastForward()      jump ahead
 *   clock.setFixedTime()     Date.now() always returns this moment
 *
 * Run it:
 *   npx playwright test tests/MiscConcept/09_clockControl.spec.ts --project=chromium --headed
 */

import { test, expect } from '@playwright/test';

test('session expires after 15 minutes', async ({ page }) => {
  await page.clock.install();
  await page.setContent(`
    <p id="session">Active</p>
    <script>
      setTimeout(() => document.getElementById('session').textContent = 'Session expired', 15 * 60 * 1000);
    </script>`);

  await page.clock.fastForward('14:00');
  await expect(page.locator('#session')).toHaveText('Active');

  await page.clock.fastForward('01:00');
  await expect(page.locator('#session')).toHaveText('Session expired');
});

test('show a greeting for a chosen date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T09:00:00'));
  await page.setContent(`
    <p id="greeting"></p>
    <script>
      const now = new Date();
      document.getElementById('greeting').textContent =
        now.getMonth() === 0 && now.getDate() === 1 ? 'Happy New Year' : 'Hello';
    </script>`);

  await expect(page.locator('#greeting')).toHaveText('Happy New Year');
});
