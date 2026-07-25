import { expect, test } from './fixtures.js';

const procurementExample = 'A program needs equipment delivered before fiscal close.';

test('public routing example resolves to P024 Procurement Services', async ({ page }) => {
  await page.goto('/route');
  await page.getByRole('button', { name: procurementExample }).click();
  await page.getByRole('button', { name: 'Route request' }).click();

  await expect(page.getByRole('heading', { name: 'Route found' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parker Bidwell' })).toBeVisible();
  await expect(page.getByText('Procurement Services Supervisor', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open person' })).toHaveAttribute('href', '/people/P024?from=route');
  await expect(page.getByRole('heading', { name: 'Approval boundary' })).toBeVisible();
});

test('directory search opens a profile and its full position description', async ({ page }) => {
  await page.goto('/directory');
  await page.getByRole('searchbox', { name: 'Search people and roles' }).fill('Procurement Services');
  await expect(page.getByRole('link', { name: 'Parker Bidwell' })).toBeVisible();
  await page.getByRole('link', { name: 'Parker Bidwell' }).click();

  await expect(page).toHaveURL(/\/people\/P024$/);
  await expect(page.getByRole('heading', { name: 'Parker Bidwell', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Decision authority' })).toBeVisible();
  await page.getByRole('link', { name: 'View position description' }).click();

  await expect(page).toHaveURL(/\/positions\/P024$/);
  await expect(page.getByRole('heading', { name: 'Procurement Services Supervisor', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Responsibility and authority matrix' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print position description' })).toBeVisible();
});

test('organization accessible tree updates the selected-person inspector', async ({ page }) => {
  await page.goto('/org');
  const parker = page.getByRole('treeitem', { name: /Parker Bidwell — Procurement Services Supervisor/ });
  await expect(parker).toHaveAttribute('aria-level');
  await parker.click();

  await expect(parker).toHaveAttribute('aria-selected', 'true');
  const inspector = page.getByRole('complementary', { name: 'Selected person' });
  await expect(inspector.getByRole('heading', { name: 'Parker Bidwell' })).toBeVisible();
  await expect(inspector.getByText('Procurement Services Supervisor', { exact: true })).toBeVisible();
});

test('practice case keeps the model answer hidden until comparison', async ({ page }) => {
  await page.goto('/practice/S004');
  await expect(page.getByRole('heading', { name: 'Action requested: Year-end purchase request' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Model route' })).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Responsible role' }).selectOption('P024');
  await page.getByRole('combobox', { name: 'Approval authority' }).selectOption('none');
  await page.getByRole('textbox', { name: 'Routing rationale' }).fill('Procurement services handles equipment purchases before fiscal close.');
  await page.getByRole('button', { name: 'Compare decision' }).click();

  await expect(page.getByRole('heading', { name: 'Aligned with the expected route' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Model route' })).toBeVisible();
  await expect(page.getByText(/Parker Bidwell — Procurement Services Supervisor/).last()).toBeVisible();
});

test('person and position deep links survive a browser refresh', async ({ page }) => {
  await page.goto('/people/P024');
  await expect(page.getByRole('heading', { name: 'Parker Bidwell', level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.reload();
  await expect(page).toHaveURL(/\/people\/P024$/);
  await expect(page.getByRole('heading', { name: 'Parker Bidwell', level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');

  await page.goto('/positions/P024');
  await page.waitForLoadState('networkidle');
  await page.reload();
  await expect(page).toHaveURL(/\/positions\/P024$/);
  await expect(page.getByRole('heading', { name: 'Procurement Services Supervisor', level: 1 })).toBeVisible();
});

test('directory presents a recoverable no-match state', async ({ page }) => {
  await page.goto('/directory');
  await page.getByRole('searchbox', { name: 'Search people and roles' }).fill('zzzz-no-civic-role');

  await expect(page.getByRole('heading', { name: 'No people or roles match these filters.' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).last().click();
  await expect(page.getByText('75 people', { exact: true })).toBeVisible();
});

test('routing presents a recoverable no-strong-match state', async ({ page }) => {
  await page.goto('/route');
  await page.getByRole('textbox', { name: 'What needs to be routed?' }).fill('quasar xylophone zephyr');
  await page.getByRole('button', { name: 'Route request' }).click();

  await expect(page.getByRole('heading', { name: 'No strong route found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse people and roles' })).toBeVisible();
});

test('routing keeps an active emergency out of the administrative queue', async ({ page }) => {
  await page.goto('/route');
  await page.getByRole('textbox', { name: 'What needs to be routed?' }).fill('A child is drowning in the pool right now.');
  await page.getByRole('button', { name: 'Route request' }).click();

  const stop = page.getByRole('alert');
  await expect(stop.getByRole('heading', { name: 'Active emergency not routed' })).toBeVisible();
  await expect(stop).toContainText('This request was not placed in an administrative queue.');
  await expect(page.getByRole('heading', { name: 'Route found' })).toHaveCount(0);
});

test('ambience is off by default', async ({ page }) => {
  await page.goto('/route');
  await expect(page.getByRole('combobox', { name: 'Ambience' })).toHaveValue('off');
});
