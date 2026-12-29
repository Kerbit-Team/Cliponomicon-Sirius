import { expect, test } from '@playwright/test';

import { t } from '../../src/shared/i18n';

// These run against the production build with no backend behind it. The requests are cut at once:
// left alone, how long they take to fail depends on the network of the machine.
test.beforeEach(({ page }) => page.route('**/api/**', (route) => route.abort()));

test('the app boots on the home page and each section says it did not load', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('home.title'));
  for (const title of [t('home.daily.title'), t('home.recent.title')]) {
    const alert = page.getByRole('region', { name: title }).getByRole('alert');
    await expect(alert).toHaveText(t('home.loadError.body'), { timeout: 15_000 });
  }
  await expect(page.getByRole('link', { name: t('home.library.link') })).toBeVisible();
});

test('an unknown route shows the not-found page', async ({ page }) => {
  await page.goto('/no-such-page');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('errors.notFound.title'));
});
