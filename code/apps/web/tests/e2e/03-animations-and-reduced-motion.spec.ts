import { expect, test } from '@playwright/test';

test.describe('Animations, Liquid Gooey Nav & Reduced Motion', () => {
  test('marquee pause toggle and liquid gooey navigation work cleanly', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop top nav check');
    await page.goto('/', { waitUntil: 'networkidle' });

    // Liquid Gooey nav navigates cleanly to Katalog Mata Kuliah
    const desktopNav = page.locator('header').first().getByRole('navigation');
    await desktopNav.getByRole('link', { name: 'Mata Kuliah' }).click();
    await expect(page).toHaveURL(/\/courses$/);
    await expect(page.locator('h1')).toContainText('Katalog Mata Kuliah');

    // Return home and check marquee pause/play button if present
    await page.goto('/', { waitUntil: 'networkidle' });
    const pauseBtn = page.getByRole('button', { name: /jeda|pause|putar|play/i }).first();
    if (await pauseBtn.isVisible()) {
      await pauseBtn.click();
      await expect(pauseBtn).toHaveAttribute('aria-pressed', 'true');
    }
  });

  test('respects prefers-reduced-motion: reduce without runtime error', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });
});
