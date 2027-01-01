import { expect, test } from '@playwright/test';

test.describe('Pure CSS :focus-within Search Bar', () => {
  test('expands on icon click, shows Fuse.js results, and collapses on outside click', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop collapsing icon search bar check');
    await page.goto('/', { waitUntil: 'networkidle' });

    const desktopHeader = page.locator('header').first();
    const trigger = desktopHeader.locator('.css-search__trigger');
    const input = desktopHeader.locator('.css-search__input');
    const results = desktopHeader.locator('.css-search__results');

    const beforeBox = await desktopHeader.locator('.css-search').boundingBox();
    expect(beforeBox?.width ?? 0).toBeLessThan(80);

    await trigger.click();
    await expect(input).toBeFocused();
    await page.waitForTimeout(380);

    const afterBox = await desktopHeader.locator('.css-search').boundingBox();
    expect(afterBox?.width ?? 0).toBeGreaterThan(150);

    await input.fill('PostgreSQL');
    await expect(results).toBeVisible();
    await expect(results).toContainText('SBD');

    // Click outside header to blur and verify collapse via pure CSS :focus-within
    await page.locator('h1').click();
    await page.waitForTimeout(380);
    const collapsedBox = await desktopHeader.locator('.css-search').boundingBox();
    expect(collapsedBox?.width ?? 0).toBeLessThan(80);
  });
});
