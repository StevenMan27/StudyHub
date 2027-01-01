import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ALL_THEME_IDS = [
  'glacier-light',
  'alabaster-pure',
  'emerald-botanical',
  'rose-quartz',
  'teal-ocean',
  'lavender-mist',
  'nordic-slate',
  'matcha-cream',
  'sky-mint',
  'pearl-lilac',
  'amber-sunlight',
  'terracotta-clay',
  'coral-dusk',
  'peach-horizon',
  'midnight-azure',
  'obsidian-noir',
  'deep-forest',
  'crimson-velvet',
  'indigo-dusk',
  'abyssal-teal',
  'espresso-roast',
  'plum-velvet',
  'moss-night',
  'steel-carbon',
];

test.describe('15 Themes, Mobile Bottom Bar & Error State SVGs', () => {
  test('all 15 themes apply via localStorage with zero FOUC on reload', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    for (const id of ALL_THEME_IDS) {
      await page.evaluate((themeId) => {
        localStorage.setItem('sem3_theme_v1', themeId);
      }, id);
      await page.reload({ waitUntil: 'domcontentloaded' });
      const active = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      expect(active, `Theme ${id} should apply immediately from localStorage`).toBe(id);
    }
  });

  test('mobile 390px renders floating bottom pill bar (5 items) with zero overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const bottomNav = page.locator('nav[aria-label="Navigasi utama bawah"]');
    await expect(bottomNav).toBeVisible();
    const links = bottomNav.locator('a');
    await expect(links).toHaveCount(5);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });

  test('404 route shows animated SVG compass and working search bar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/halaman-yang-pasti-tidak-ada', { waitUntil: 'networkidle' });
    await expect(page.getByText('404 · HALAMAN TIDAK DITEMUKAN')).toBeVisible();
    await expect(page.locator('main svg').first()).toBeVisible();
    await expect(page.locator('main').getByRole('search')).toBeVisible();
  });

  test('centered Settings modal shows 15 themes, MoodToggle (Siang/Senja/Malam), and locks body scroll', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const activeHeader = isMobile ? page.locator('header').nth(1) : page.locator('header').first();
    await activeHeader.getByRole('button', { name: /Pengaturan Tema & Bahasa/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // Verify body scroll lock active
    const bodyOverflowOpen = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflowOpen).toBe('hidden');

    // Verify all 24 themes exist inside modal (10 Light, 4 Sunset, 10 Dark)
    const themeButtons = dialog.locator('section[aria-labelledby="settings-themes-heading"] button[aria-pressed]');
    await expect(themeButtons).toHaveCount(24);

    // Verify 3-state celestial MoodToggle switches theme cleanly
    await dialog.getByTestId('mood-toggle-sunset').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'amber-sunlight');

    await dialog.getByTestId('mood-toggle-dark').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight-azure');

    await dialog.getByTestId('mood-toggle-light').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'glacier-light');

    // Close and verify body scroll restored
    await dialog.getByRole('button', { name: /Tutup pengaturan/i }).click();
    await expect(dialog).toBeHidden();
    const bodyOverflowClosed = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflowClosed).toBe('');
  });

  test('all 10 dark, 4 sunset, and 2 new light themes pass axe-core WCAG AA contrast', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Run multi-theme contrast sweep once on desktop');
    test.setTimeout(90000);
    const sampleThemes = [
      'sky-mint',
      'pearl-lilac',
      'amber-sunlight',
      'terracotta-clay',
      'coral-dusk',
      'peach-horizon',
      'midnight-azure',
      'obsidian-noir',
      'deep-forest',
      'crimson-velvet',
      'indigo-dusk',
      'abyssal-teal',
      'espresso-roast',
      'plum-velvet',
      'moss-night',
      'steel-carbon',
    ];
    await page.goto('/', { waitUntil: 'networkidle' });
    for (const id of sampleThemes) {
      await page.evaluate((themeId) => {
        localStorage.setItem('sem3_theme_v1', themeId);
      }, id);
      await page.reload({ waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2aa'])
        .analyze();
      const contrastFails = results.violations.filter((v) => v.id === 'color-contrast');
      expect(
        contrastFails,
        `Contrast violation on theme ${id}: ${contrastFails.map((v) => v.nodes.map((n) => n.html).join(', ')).join(' | ')}`,
      ).toEqual([]);
    }
  });
});
