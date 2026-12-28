# Company-style Playwright project

A small project laid out the way a team would run it. The app is a local "Leave Portal" (`app/server.js`) with admin, manager and employee roles. No internet is needed to run the tests.

## Run

From the repository root:

```bash
npm install
npx playwright install chromium
npx playwright test -c company-style                  # everything
npx playwright test -c company-style --grep @smoke    # quick check
```

Choose the environment (PowerShell):

```powershell
$env:TEST_ENV='qa'; npx playwright test -c company-style
```

## What to study

| Concept | File |
|---|---|
| Environments | `config/dev.env`, `config/qa.env`, `playwright.config.ts` |
| Log in once per role (setup project) | `tests/auth.setup.ts` |
| API test data with cleanup, isolation | `src/fixtures.ts` |
| Tags | `tests/leave.spec.ts` |
| Data-driven tests | `tests/access.spec.ts`, `data/access-rules.json` |
| CI, sharding, merged report | `../.github/workflows/company-style.yml` |

## In CI

- Pull request: only `@smoke` tests.
- Push to `main`, nightly, or manual run: all tests.
- Two shards run on separate machines; a final job merges them into one HTML report (artifact `html-report`).
- Passwords come from the repository secrets `ADMIN_PASSWORD`, `MANAGER_PASSWORD` and `EMPLOYEE_PASSWORD`. Without them the practice defaults are used.

## Different from a real company

The "dev" and "qa" environments here are the same local app on two ports. In a real project `BASE_URL` points to deployed servers, there is no `webServer` block, and there are no default passwords.
