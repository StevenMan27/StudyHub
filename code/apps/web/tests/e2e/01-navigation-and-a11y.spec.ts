import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  '/',
  '/courses',
  '/courses/pbo',
  '/courses/pbo/week/1/teori',
  '/courses/jarkom/week/1/praktikum',
  '/quiz',
  '/progress',
  '/downloads',
  '/tidak-ada-rute-ini',
];

test.describe('Navigation, Console Hygiene & Accessibility', () => {
  test('all core routes load without console/page errors or horizontal overflow', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!txt.includes('fonts.googleapis.com') && !txt.includes('fonts.gstatic.com')) {
          errors.push(`console.error: ${txt}`);
        }
      }
    });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#main-content', { state: 'visible' });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow on route ${route}`).toBe(false);
    }

    expect(errors, `Unexpected runtime errors:\n${errors.join('\n')}`).toEqual([]);
  });

  test('axe-core WCAG AA passes on key pages (default Glacier Light theme)', async ({ page }) => {
    for (const route of ['/', '/courses', '/courses/pbo', '/quiz', '/progress', '/downloads', '/404']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const serious = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(
        serious,
        `WCAG violations on ${route}: ${serious.map((v) => `${v.id}: ${v.help}`).join(' | ')}`,
      ).toEqual([]);
    }
  });
});
