import { expect, test } from '@playwright/test';

test.describe('Multi-Language Top 100, RTL & JSON Backup', () => {
  test('switches language id -> en -> ar (sets dir=rtl automatically)', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // Open unified Settings sheet (header index differs desktop vs mobile)
    const activeHeader = isMobile ? page.locator('header').nth(1) : page.locator('header').first();
    await activeHeader.getByRole('button', { name: /Pengaturan Tema & Bahasa/i }).click();
    const dialog = page.getByRole('dialog');
    if (isMobile) {
      await dialog.getByRole('tab', { name: /Bahasa \(100\)/i }).click();
    }
    const langSearch = dialog.locator('input[type="search"], input[type="text"]').first();
    await expect(langSearch).toBeVisible();

    // Switch to English
    await langSearch.fill('English');
    await dialog.getByRole('button', { name: /English/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // Switch to Arabic (RTL)
    await langSearch.fill('Arabic');
    await dialog.getByRole('button', { name: /العربية|Arabic/i }).first().click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('export JSON backup, reset local data, and restore from backup', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/courses/alstrudat/week/1/teori', { waitUntil: 'networkidle' });

    // Mark one module complete
    const completeBtn = page.getByRole('button', { name: /Tandai Sudah Dipelajari/i });
    if (await completeBtn.isVisible()) {
      await completeBtn.click();
    }

    await page.goto('/progress', { waitUntil: 'networkidle' });
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-json-btn').click(),
    ]);
    const backupPath = await download.path();
    expect(backupPath).toBeTruthy();

    // Reset all local data
    await page.getByTestId('reset-data-btn').click();
    await page.getByRole('button', { name: /Ya, Reset Semua/i }).click();
    await expect(page.getByText(/telah dihapus/i)).toBeVisible();

    // Restore from exported JSON
    if (backupPath) {
      await page.getByTestId('import-json-input').setInputFiles(backupPath);
      await expect(page.getByText(/Backup dipulihkan/i)).toBeVisible();
    }
  });
});
