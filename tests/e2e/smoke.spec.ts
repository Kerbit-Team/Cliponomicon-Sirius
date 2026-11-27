import { expect, test } from '@playwright/test';

import { t } from '../../src/shared/i18n';

test('the app boots and shows the home page', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    t('home.title', { instance: 'Cliponomicon' }),
  );
  await expect(page.getByText(t('home.empty'))).toBeVisible();
});

test('an unknown route shows the not-found page', async ({ page }) => {
  await page.goto('/no-such-page');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('errors.notFound.title'));
});
