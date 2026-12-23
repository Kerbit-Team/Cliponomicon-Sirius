import { expect, test } from '@playwright/test';

import { t } from '../../src/shared/i18n';

// These run against the production build with no backend behind it.

test('the app boots on the home page and says the clips did not load', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('home.daily.title'));
  await expect(page.getByRole('alert')).toHaveText(t('home.loadError.body'), { timeout: 15_000 });
  await expect(page.getByRole('link', { name: t('home.library.link') })).toBeVisible();
});

test('sections the backend cannot fill yet hold their place', async ({ page }) => {
  await page.goto('/');

  for (const title of [t('home.daily.title'), t('home.recommended.title')]) {
    const notice = page.getByRole('region', { name: title }).getByText(t('home.comingSoon'));
    // A trial click fails when something covers the text, which toBeVisible() does not notice.
    await notice.click({ trial: true });
  }
});

test('an unknown route shows the not-found page', async ({ page }) => {
  await page.goto('/no-such-page');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('errors.notFound.title'));
});
