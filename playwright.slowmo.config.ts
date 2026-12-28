import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Highlights + on-page speed slider (see tests/BasicConcept/highlight.ts). Set HIGHLIGHT=0 to disable.
process.env.HIGHLIGHT = process.env.HIGHLIGHT ?? '1';

// Watchable run: npx playwright test <file> --headed -c playwright.slowmo.config.ts
// SLOWMO = starting delay in ms before each action (drag the on-page slider to change it live).
export default defineConfig(base, {
  workers: 1,
  fullyParallel: false,
  timeout: 180_000,
});
