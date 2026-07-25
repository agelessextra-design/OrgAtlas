import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.js';

const procurementExample = 'A program needs equipment delivered before fiscal close.';

async function expectNoCriticalOrSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const blocking = results.violations.filter(({ impact }) => impact === 'critical' || impact === 'serious');
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
}

test('route idle state has no critical or serious axe violations', async ({ page }) => {
  await page.goto('/route');
  await expect(page.getByRole('heading', { name: 'Route a request' })).toBeVisible();
  await expectNoCriticalOrSeriousViolations(page);
});

test('route result has no critical or serious axe violations', async ({ page }) => {
  await page.goto('/route');
  await page.getByRole('button', { name: procurementExample }).click();
  await page.getByRole('button', { name: 'Route request' }).click();
  await expect(page.getByRole('heading', { name: 'Route found' })).toBeVisible();
  await expectNoCriticalOrSeriousViolations(page);
});

const pages = [
  { name: 'directory', path: '/directory', heading: 'People & roles' },
  { name: 'profile', path: '/people/P024', heading: 'Parker Bidwell' },
  { name: 'organization map', path: '/org', heading: 'Organization map' },
  { name: 'practice case', path: '/practice/S004', heading: 'Action requested: Year-end purchase request' },
  { name: 'about', path: '/about', heading: 'About this demo' }
];

for (const pageCase of pages) {
  test(`${pageCase.name} has no critical or serious axe violations`, async ({ page }) => {
    await page.goto(pageCase.path);
    await expect(page.getByRole('heading', { name: pageCase.heading, level: 1 })).toBeVisible();
    await expectNoCriticalOrSeriousViolations(page);
  });
}
