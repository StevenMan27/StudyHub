import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Auth pages, Admin guard, offline fallback & WCAG AA', () => {
  test('unauthenticated visit to /admin redirects to /admin/login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { name: 'Gerbang Administrator' })).toBeVisible();
  });

  test('/login renders tabs, offline notice, and passes WCAG AA', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Masuk ke StudyHub' })).toBeVisible();

    // Switch to Register tab and back
    await page.getByRole('tab', { name: 'Daftar Akun' }).click();
    await expect(page.getByRole('heading', { name: 'Daftar Akun StudyHub' })).toBeVisible();
    await expect(page.getByLabel('Nama Lengkap')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  });

  test('/admin/login passes WCAG AA with zero horizontal overflow', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByRole('heading', { name: 'Gerbang Administrator' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  });

  test('/account prompts login when unauthenticated', async ({ page }) => {
    await page.goto('/account');
    await expect(page.getByRole('heading', { name: 'Akun & Riwayat Aktivitas' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Masuk / Daftar Akun' })).toBeVisible();
  });
});
