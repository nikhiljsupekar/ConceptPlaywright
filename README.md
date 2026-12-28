# ConceptPlaywright

Hands-on Playwright (TypeScript) practice. Each file in `tests/BasicConcept/` covers one widget of a public practice website, from the simplest (text boxes) to the trickiest (iframes, drag and drop, new tabs).

- Practice site: <https://testautomationpractice.blogspot.com/>
- `13_iframe.spec.ts` also uses <https://rahulshettyacademy.com/AutomationPractice/>

Every spec file starts with a comment block that explains **what the page section is**, **what each test does**, **which Playwright features it practises** and **the command to run it**. Read that block first, then the code.

## Setup (one time)

You need [Node.js](https://nodejs.org/) (current LTS, 20 or newer) and Git.

```bash
git clone https://github.com/nikhiljsupekar/ConceptPlaywright.git
cd ConceptPlaywright
npm install
npx playwright install chromium
```

## Run the tests

| What you want | Command |
|---|---|
| All tests, no browser window | `npx playwright test --project=chromium` |
| All tests with the browser visible | `npm run test:headed` |
| One file | `npx playwright test tests/BasicConcept/13_iframe.spec.ts --project=chromium` |
| One file, browser visible | `npx playwright test tests/BasicConcept/13_iframe.spec.ts --project=chromium --headed` |
| One test by name | `npx playwright test -g "drag the box" --project=chromium` |
| Playwright UI mode (pick and watch tests) | `npm run test:ui` |
| Step through with the inspector | `npm run test:debug` |
| Open the last HTML report | `npm run report` |
| Record your own test | `npm run codegen` |

### Watch a test run (slow motion + highlight)

Good for learning, because you can see what Playwright clicks and types.

- `HIGHLIGHT=1` outlines the element being used in red/yellow. Helper code: `tests/BasicConcept/highlight.ts` and `spotlight()` in `tests/BasicConcept/helpers.ts`.
- `SLOWMO=800` waits 800 ms between every action.

PowerShell (Windows):

```powershell
$env:HIGHLIGHT='1'; $env:SLOWMO='800'
npx playwright test tests/BasicConcept/15_slider.spec.ts --project=chromium --headed --workers=1
```

macOS / Linux / Git Bash:

```bash
HIGHLIGHT=1 SLOWMO=800 npx playwright test tests/BasicConcept/15_slider.spec.ts --project=chromium --headed --workers=1
```

Or use the ready-made script, which also adds a speed slider to the page that you can drag while the test runs:

```bash
npm run test:slow -- tests/BasicConcept/15_slider.spec.ts
```

Without `HIGHLIGHT` and `SLOWMO` the tests run at full speed, so they are safe to run in CI.

## The tests, in learning order

| # | File | What it practises |
|---|---|---|
| 01 | `01_Page_Overview` | Title, URL, headings and links of the page |
| 02 | `02_form_text_fields` | `fill`, `clear`, placeholders and max length |
| 03 | `03_radioandcheckbox` | Radio buttons and checkboxes, loops, `nth()` |
| 04 | `04_dropdown` | `selectOption` by value, label and index; multi-select |
| 05 | `05_datepicker` | Calendar popups, date formats, date range |
| 06 | `06_File_upload` | `setInputFiles` with in-memory and on-disk files |
| 07 | `07_staticwebtable` | Reading rows, columns and cells of a fixed table |
| 08 | `08_dynamicwebtable` | Finding a column by its header when the data changes |
| 09 | `09_paginationwebtable` | Walking through pages and collecting data |
| 10 | `10_alertandpopups` | Alert, confirm and prompt dialogs |
| 11 | `11_newtabandpopupwindow` | New tabs and popup windows |
| 12 | `12_Mousehover` | `hover` and `dblclick` |
| 13 | `13_iframe` | `frameLocator` for content inside an iframe |
| 14 | `14_draganddrop` | `dragTo` and manual mouse drag |
| 15 | `15_slider` | Keyboard and mouse control of a range slider |
| 16 | `16_svgelements` | Reading SVG shapes and their attributes |
| 17 | `17_scrollingdropdown` | A custom dropdown with 100 scrolling items |
| 18 | `18_labelsandlinks` | Labels, links and broken links (`href` checks) |
| 19 | `19_formandfooterlinks` | The whole form together, plus footer links |
| 20 | `20_shadowdom` | Elements inside open and nested Shadow DOM |
| 21 | `21_SimpleApi` | GET, POST, PATCH and DELETE requests |
| 22 | `22_objectFreeze` | `Object.freeze`, shallow and deep freeze and copy, `as const` |
| 23 | `23_enum` | String and number enums, `as const` alternative |
| 24 | `24_typeAndInterface` | `type`, `interface`, `extends`, optional fields |
| 25 | `25_unionTypes` | Union types and narrowing |
| 26 | `26_generics` | Generic functions and an API helper |
| 27 | `27_utilityTypes` | `Partial`, `Pick`, `Omit`, `Record` |

Specs 22 to 27 teach TypeScript. Playwright does not check types while running, so check them with `npx tsc --noEmit`.

## MiscConcept: advanced topics

The specs in `tests/MiscConcept/` go beyond single widgets. Each starts with a comment block, like the others.

| # | File | What it practises |
|---|---|---|
| 01 | `01_authStorageState` | Log in once and reuse the session with `storageState` |
| 02 | `02_visualTesting` | `toHaveScreenshot`: full page, one element, masking |
| 03 | `03_downloadGeolocationDevices` | Downloads, fake location, phone emulation |
| 04 | `04_roleBasedPromises` | Admin, Manager and Employee in three contexts; `Promise` methods |
| 05 | `05_apiPromises` | `Promise` methods with API calls |
| 06 | `06_networkMocking` | `page.route`: fake, change and block requests |
| 07 | `07_fixturesAndPOM` | Custom fixtures and Page Object Model |
| 08 | `08_smartAssertions` | `expect.soft`, `expect.poll`, `toPass` |
| 09 | `09_clockControl` | `page.clock`: fake date and time |
| 10 | `10_debugging` | `test.step`, console errors, attachments, `page.pause` |
| 11 | `11_accessibility` | Accessibility scans with `@axe-core/playwright` |
| 12 | `12_workers` | Workers, parallel and serial modes, sharding |
| 13 | `13_sharedSetup` | Worker and test fixtures; what is shared and what is not |

```bash
npm install
npx playwright test tests/MiscConcept --project=chromium
```

- `roleApp.ts` is a small practice app that Playwright serves itself; `fixtures.ts` and `pages.ts` support spec 07.
- Specs 01, 02, 03, 05, 06 and 11 use public sites (`saucedemo.com`, `dummyjson.com`), so they need internet.
- The screenshot baselines were made on Windows. On macOS or Linux, run spec 02 once with `--update-snapshots`.

## Project layout

```
tests/BasicConcept/
  01_..27_*.spec.ts    the tests (one widget per file)
  helpers.ts           OpenSite(), spotlight(), spotlightTitle()
  highlight.ts         on-page highlight and speed slider (HIGHLIGHT=1)
  files/               PDFs used by the upload test (06)
playwright.config.ts          normal settings
playwright.slowmo.config.ts   settings for watchable runs
```

## Tips

- The practice sites are public and can change. If a test fails after a site change, open the report (`npm run report`) and look at the screenshot and video of the failure.
- Prefer Playwright's built-in waiting (`expect(...).toBeVisible()` and similar) over fixed pauses such as `waitForTimeout`. The tests in this repo use no fixed waits.
- Do not leave `test.only` in a file you commit; it silently skips every other test.
