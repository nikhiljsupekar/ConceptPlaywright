/**
 * 06 | File Upload
 * ------------------------------------------------------------------------
 * ABOUT
 *   The Upload Single File and Upload Multiple Files forms. Playwright attaches files straight to the hidden <input type="file">, with no file-picker dialog.
 *
 * WHAT THE TESTS DO
 *   - Single file built in memory (no file on disk) and the status text shows name, size and type.
 *   - Multiple on-disk PDFs from tests/BasicConcept/files/ (needs those PDFs to exist).
 *   - Multiple text files generated during the test.
 *
 * KEY PLAYWRIGHT CONCEPTS
 *   setInputFiles, Buffer, fs / path, testInfo
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/06_File_upload.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { OpenSite } from './helpers';
import * as fs from 'fs';
import * as path from 'path';

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
    await OpenSite(page);
});

test('single file: In-memory file', async ({ page }) => {

    await page.locator('#singleFileInput').setInputFiles({
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('hello playwright'), // 16 bytes
    });

    await page.getByRole('button', { name: 'Upload Single File' }).click();

    await expect(page.locator('#singleFileStatus')).toHaveText(
        'Single file selected: notes.txt, Size: 16 bytes, Type: text/plain'
    );
});

test('multiple files: on-disk PDFs', async ({ page }) => {

    const sop = path.join(__dirname, 'files', 'MultiAgentQAStation_SOP.pdf');
    const arch = path.join(__dirname, 'files', 'MultiAgentQAStation_Architecture.pdf');

    await page.locator('#multipleFilesInput').setInputFiles([sop, arch]);
    await page.getByRole('button', { name: 'Upload Multiple Files' }).click();

    const status = page.locator('#multipleFilesStatus');
    await expect(status).toContainText('Multiple files selected:');
    await expect(status).toContainText(
        `MultiAgentQAStation_SOP.pdf, Size: ${fs.statSync(sop).size} bytes, Type: application/pdf`
    );
    await expect(status).toContainText(
        `MultiAgentQAStation_Architecture.pdf, Size: ${fs.statSync(arch).size} bytes, Type: application/pdf`
    );
});

test('multiple files: generated text files', async ({ page }, testInfo) => {

    const fileA = testInfo.outputPath('a.txt');
    const fileB = testInfo.outputPath('b.txt');

    fs.writeFileSync(fileA, 'aaaa');  // 4 bytes
    fs.writeFileSync(fileB, 'bbbbb'); // 5 bytes

    await page.locator('#multipleFilesInput').setInputFiles([fileA, fileB]);
    await page.getByRole('button', { name: 'Upload Multiple Files' }).click();

    const status = page.locator('#multipleFilesStatus');
    await expect(status).toContainText('Multiple files selected:');
    await expect(status).toContainText('a.txt, Size: 4 bytes, Type: text/plain');
    await expect(status).toContainText('b.txt, Size: 5 bytes, Type: text/plain');
});
