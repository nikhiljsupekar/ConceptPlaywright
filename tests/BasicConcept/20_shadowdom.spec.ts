/**
 * SHADOW DOM - Shadow Document Object Model
 *
 * What is it?
 *   Shadow DOM lets a developer encapsulate HTML, CSS and JS inside a component.
 *   It creates a separate DOM tree inside the page, keeping the component's
 *   internal structure away from the main DOM.
 *   In simple words: Shadow DOM is like a private section inside a webpage.
 *
 * How it looks on our practice page:
 *
 *   #shadow_host                    <- normal DIV on the page (the "host")
 *    └── #shadow-root (open)        <- private tree, hidden from document.querySelector
 *         ├── "Mobiles" text
 *         ├── #nested_shadow_host   <- a second host inside the first
 *         │    └── #shadow-root (open)
 *         │         └── "Laptops"
 *         ├── Blog link
 *         └── text input, checkbox, file input
 *
 * Key lessons from these tests:
 *   1. Playwright locators pierce OPEN shadow roots automatically, at any depth.
 *      No extra code is needed (Selenium needs extra steps).
 *   2. scrollIntoViewIfNeeded() scrolls to an element only when it is off-screen,
 *      so we can watch the test in headed mode.
 *   3. page.evaluate() runs plain JavaScript inside the browser. We use it to
 *      inspect the REAL DOM and prove that:
 *        - the host has 0 normal children (content lives in the shadow root)
 *        - mode is 'open' (a 'closed' root cannot be reached from outside)
 *        - document.querySelector cannot see inside the shadow root,
 *          but shadowRoot.querySelector can - that is the shadow boundary
 *   4. Nested shadow roots follow the same rule: each boundary hides what is
 *      inside it from the levels above.
 *
 * Run it visibly (red/yellow highlight + slow motion):
 *   $env:HIGHLIGHT='1'; $env:SLOWMO='800'
 *   npx playwright test tests/BasicConcept/20_shadowdom.spec.ts --project=chromium --headed --workers=1
 */

import {test, expect} from '@playwright/test';
import {OpenSite, spotlight} from './helpers';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

 const host = (page: import('@playwright/test').Page)=> page.locator('#shadow_host');

 test('text inside dthe Shadow root', async ({ page }) =>{

   const mobiles = host(page).getByText('Mobiles');
   await mobiles.scrollIntoViewIfNeeded();
   await spotlight(mobiles);
   await expect(mobiles).toBeVisible();

 });

 test('link inside Shadow root', async ({ page }) =>{

const blog= host(page).getByRole('link', { name: 'Blog' });
await blog.scrollIntoViewIfNeeded();
await spotlight(blog);
await expect(blog).toBeVisible();
await expect(blog).toHaveAttribute('href', 'https://www.pavantestingtools.com/');

 });

 test('type into an input inside the Shadow root', async ({ page }) =>{
  const input = host(page).locator('input[type="text"]');
  await input.scrollIntoViewIfNeeded();
  await spotlight(input);
  await input.fill('testing');
  await expect(input).toHaveValue('testing');
  await spotlight(input);

 });


 test('verify real DOM structure of the Shadow root with page.evaluate', async ({ page }) =>{

  // show the shadow host on screen before inspecting it
  await host(page).scrollIntoViewIfNeeded();
  await spotlight(host(page), 2500);

  const info = await page.evaluate(() => {
    const hostEl = document.querySelector('#shadow_host') as HTMLElement;
    const root = hostEl.shadowRoot;

    return {
      hostTag: hostEl.tagName,
      // the host's own light DOM children (shadow content is NOT in here)
      lightChildren: hostEl.children.length,
      hasShadowRoot: !!root,
      mode: root?.mode,
      // serialised tree inside the shadow root
      shadowHTML: root?.innerHTML.trim(),
      shadowChildTags: root ? Array.from(root.children).map(c => c.tagName) : [],
      // proves the main DOM cannot see inside the shadow root
      visibleFromMainDom: document.querySelector('#shadow_host input[type="text"]') !== null,
      visibleViaShadowRoot: root?.querySelector('input[type="text"]') !== null,
    };
  });

  console.log(JSON.stringify(info, null, 2));

  expect(info.hostTag).toBe('DIV');
  expect(info.hasShadowRoot).toBe(true);
  expect(info.mode).toBe('open');
  expect(info.shadowChildTags.length).toBeGreaterThan(0);
  // normal document.querySelector can't pierce the shadow boundary...
  expect(info.visibleFromMainDom).toBe(false);
  // ...but shadowRoot.querySelector can
  expect(info.visibleViaShadowRoot).toBe(true);

 });


 test('verify NESTED Shadow root structure with page.evaluate', async ({ page }) =>{

  // outline the outer host, then the content that lives in the nested root
  await host(page).scrollIntoViewIfNeeded();
  await spotlight(host(page), 2000);
  await spotlight(page.locator('#nested_shadow_content'), 2500);

  const info = await page.evaluate(() => {
    const outerRoot = document.querySelector('#shadow_host')!.shadowRoot!;
    const nestedHost = outerRoot.querySelector('#nested_shadow_host') as HTMLElement;
    const nestedRoot = nestedHost.shadowRoot;

    return {
      nestedHostFound: !!nestedHost,
      // nested host itself has no light DOM children, its content lives in its own shadow root
      nestedLightChildren: nestedHost.children.length,
      hasNestedRoot: !!nestedRoot,
      mode: nestedRoot?.mode,
      nestedHTML: nestedRoot?.innerHTML.trim(),
      nestedChildTags: nestedRoot ? Array.from(nestedRoot.children).map(c => c.tagName) : [],
      nestedText: nestedRoot?.textContent?.trim(),
      // each boundary hides what is inside it
      seenFromMainDom: document.querySelector('#nested_shadow_content') !== null,
      seenFromOuterRoot: outerRoot.querySelector('#nested_shadow_content') !== null,
      seenFromNestedRoot: nestedRoot?.querySelector('#nested_shadow_content') !== null,
    };
  });

  console.log(JSON.stringify(info, null, 2));

  expect(info.nestedHostFound).toBe(true);
  expect(info.hasNestedRoot).toBe(true);
  expect(info.mode).toBe('open');
  expect(info.nestedText).toContain('Laptops');
  // neither the main DOM nor the outer shadow root can see the nested content
  expect(info.seenFromMainDom).toBe(false);
  expect(info.seenFromOuterRoot).toBe(false);
  // only the nested shadow root itself can
  expect(info.seenFromNestedRoot).toBe(true);

  // Playwright CSS locators pierce open shadow roots automatically, at any depth
  const laptops = page.locator('#nested_shadow_content').getByText('Laptops');
  await laptops.scrollIntoViewIfNeeded();
  await spotlight(laptops);
  await expect(laptops).toBeVisible();

 });
