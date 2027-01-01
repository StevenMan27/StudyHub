import { expect, test } from '@playwright/test';

test.describe('Module Reader & Direct Download', () => {
  test('separates Teori worked examples vs Praktikum checklist persisted across reload', async ({ page }) => {
    await page.goto('/courses/alstrudat/week/1/teori', { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByText('Pengerjaan Soal & Pembahasan Materi', { exact: true })).toBeVisible();

    // Switch to Praktikum tab
    await page.getByRole('tab', { name: 'Praktikum' }).click();
    await expect(page).toHaveURL(/\/praktikum$/);
    await expect(page.getByText('Checklist Pengerjaan Interaktif', { exact: true }).first()).toBeVisible();

    // Check first interactive checklist item and verify persistence after reload
    const firstCheck = page.locator('input[type="checkbox"]').first();
    await expect(firstCheck).toBeVisible();
    await firstCheck.check();
    await expect(firstCheck).toBeChecked();

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('input[type="checkbox"]').first()).toBeChecked();
  });

  test('bottom Direct Download button triggers a real non-HTML binary file download', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/courses/sbd/week/1/teori', { waitUntil: 'networkidle' });

    const downloadSection = page.locator('section[aria-label*="Direct Download"]').first();
    await expect(downloadSection).toBeVisible();

    const firstDownloadBtn = downloadSection.getByRole('button', { name: /Unduh/i }).first();
    await expect(firstDownloadBtn).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      firstDownloadBtn.click(),
    ]);

    const suggested = download.suggestedFilename();
    expect(suggested.length).toBeGreaterThan(2);
    expect(suggested.toLowerCase().endsWith('.html')).toBe(false);
    const failure = await download.failure();
    expect(failure).toBeNull();
  });
});
