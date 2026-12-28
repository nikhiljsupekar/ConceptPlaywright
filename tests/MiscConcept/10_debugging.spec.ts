/**
 * DEBUGGING - find out why a test fails
 *
 * Tools from the command line:
 *   npx playwright test <file> --ui          pick tests and watch every step
 *   npx playwright test <file> --debug       step through with the Inspector
 *   npx playwright test <file> --trace on    record a trace, then: npm run report
 *
 * Tools in the code (shown below):
 *   test.step            named steps in the report
 *   console / pageerror  see what the page itself complains about
 *   testInfo.attach      put a screenshot into the report
 *   page.pause()         stop and inspect (only when PAUSE=1 and --headed)
 *
 * Run and pause:
 *   $env:PAUSE='1'
 *   npx playwright test tests/MiscConcept/10_debugging.spec.ts --project=chromium --headed
 */

import { test, expect } from '@playwright/test';

test('steps, browser messages and attachments', async ({ page }, testInfo) => {
  const messages: string[] = [];
  page.on('console', message => messages.push(message.text()));
  page.on('pageerror', error => messages.push(`PAGE ERROR: ${error.message}`));

  await test.step('open a page that has a bug', async () => {
    await page.setContent(`
      <button onclick="console.log('Save clicked'); missingFunction()">Save</button>`);
  });

  await test.step('click Save', async () => {
    if (process.env.PAUSE) await page.pause();
    await page.getByRole('button', { name: 'Save' }).click();
  });

  await test.step('collect evidence', async () => {
    await testInfo.attach('after-save', { body: await page.screenshot(), contentType: 'image/png' });
    await testInfo.attach('browser-messages', { body: messages.join('\n'), contentType: 'text/plain' });
  });

  // the button looks fine on screen; only the messages reveal the bug
  await expect.poll(() => messages).toContain('Save clicked');
  await expect.poll(() => messages).toContainEqual(expect.stringContaining('missingFunction'));
});
