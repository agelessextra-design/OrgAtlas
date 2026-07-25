import { expect, test } from './fixtures.js';

const viewports = [320, 375, 768, 1024, 1440];
const responsivePages = [
  { path: '/route', heading: 'Route a request' },
  { path: '/directory', heading: 'People & roles' },
  { path: '/people/P024', heading: 'Parker Bidwell' },
  { path: '/positions/P024', heading: 'Procurement Services Supervisor' },
  { path: '/org', heading: 'Organization map' },
  { path: '/practice/S004', heading: 'Action requested: Year-end purchase request' },
  { path: '/about', heading: 'About this demo' }
];

for (const width of viewports) {
  test(`critical pages do not overflow at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const pageCase of responsivePages) {
      await page.goto(pageCase.path);
      await expect(page.getByRole('heading', { name: pageCase.heading, level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        body: document.body.scrollWidth,
        document: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth
      }));
      const message = `${pageCase.path} overflows at ${String(width)}px: ${JSON.stringify(dimensions)}`;
      expect(dimensions.body, message).toBeLessThanOrEqual(dimensions.viewport);
      expect(dimensions.document, message).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}

test('reduced motion reduces computed transition and animation durations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/route');
  const routeButton = page.getByRole('button', { name: 'Route request' });
  await expect(routeButton).toBeVisible();

  const motion = await routeButton.evaluate((element) => {
    const style = getComputedStyle(element);
    const toMilliseconds = (value: string) => Math.max(...value.split(',').map((part) => {
      const duration = part.trim();
      return duration.endsWith('ms') ? Number.parseFloat(duration) : Number.parseFloat(duration) * 1000;
    }));
    return {
      animationMilliseconds: toMilliseconds(style.animationDuration),
      transitionMilliseconds: toMilliseconds(style.transitionDuration),
      rootScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior
    };
  });

  expect(motion.animationMilliseconds).toBeLessThanOrEqual(0.01);
  expect(motion.transitionMilliseconds).toBeLessThanOrEqual(0.01);
  expect(motion.rootScrollBehavior).toBe('auto');
});
