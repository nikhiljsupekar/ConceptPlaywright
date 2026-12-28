/**
 * 03 | Radio Buttons and Checkboxes
 * ------------------------------------------------------------------------
 * ABOUT
 *   The Gender radio buttons and the Days checkboxes of the Form. Radios allow one choice in a group; checkboxes allow any number.
 *
 * WHAT THE TESTS DO
 *   - Nothing is selected by default; select Male, then Female (Male un-selects).
 *   - Seven day checkboxes, all unchecked at the start.
 *   - Check/uncheck one day, select all days with a loop, select only weekend days.
 *   - Pick checkboxes by position (nth).
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   check, uncheck, toBeChecked, locator.all(), nth(), test.describe
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/03_radioandcheckbox.spec.ts --headed
 */

import {test, expect} from '@playwright/test';
import {OpenSite,SITE_URL} from './helpers';

test.setTimeout(90000);

const Days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test.describe('gender radio buttons', () => {
  test('nothing selected by default', async ({ page }) => {
    await expect(page.getByLabel('Male', { exact: true })).not.toBeChecked();
    await expect(page.getByLabel('Female')).not.toBeChecked();
  });''


  test('select Male and Female', async ({ page }) => {
    await page.getByLabel('Male', { exact: true }).check();
    await expect(page.getByLabel('Male', { exact: true })).toBeChecked();
    await expect(page.getByLabel('Female')).not.toBeChecked();
  });
});

test.describe('gender radio buttons', () => {
  test('switching to feamle and unselect male', async ({ page }) => {
   //await page.locator('#male').check();
   await page.locator('#female').check();
   await expect(page.locator('#female')).toBeChecked();
   await expect(page.locator('#male')).not.toBeChecked();

    });
  });


test.describe('days checkboxes', () => {
  test('there are seven checkboxes all unchecked ', async ({ page }) => {
    for (const day of Days) {
      await expect(page.getByRole('checkbox', { name: day })).not.toBeChecked();
    }
  });
   
  test('check and uncheck one day', async ({ page }) => {
    const monday=page.getByRole('checkbox', { name: 'Monday' });
    await monday.check();
    await expect(monday).toBeChecked();
    await monday.uncheck();
    await expect(monday).not.toBeChecked();
  });

  test('select all days with loop', async ({ page }) => {
    for (const day of Days) {
      await page.getByLabel(day).check();
    }
    for (const day of Days) {
      await expect(page.getByLabel(day)).toBeChecked();
    }
  });

  test('select only weekend days', async ({ page }) => {
    const  weekendDays=['Sunday','Saturday'];
    for (const day of weekendDays) {
      await page.getByLabel(day).check();
    }
    for (const day of weekendDays) {
      await expect(page.getByLabel(day)).toBeChecked();
    }
  });
});

test.describe('checkboxes by position', () => {
test('select the atleast 3 checkboxe by position', async ({ page }) => {
  const checkboxes=page.locator('input.form-check-input[type="checkbox"]');
  const total= await checkboxes.count();
  expect(total).toBe(7);

  for (let i=total-3; i<total; i++) {
    await checkboxes.nth(i).check();
  }
  await expect(checkboxes.nth(4)).toBeChecked();
  await expect(checkboxes.nth(5)).toBeChecked();
  await expect(checkboxes.nth(6)).toBeChecked();
});
});
