import { expect, test } from '@playwright/test';

import { t } from '../../src/shared/i18n';
import { makeVideo } from '../../src/test/mocks/videos';

const videos = Array.from({ length: 12 }, (_, index) =>
  makeVideo({ id: `clip-${index}`, title: `Clip número ${index}` }),
);

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 404, json: { detail: '' } }));
  await page.route('**/api/videos?*', (route) =>
    route.fulfill({ json: { items: videos, total: 1210, limit: 16, offset: 0 } }),
  );
  await page.route('**/api/carousel', (route) =>
    route.fulfill({ json: { date: '2026-12-23', items: videos.slice(7) } }),
  );
});

test('the home shows the last eight clips and opens one', async ({ page }) => {
  await page.goto('/');

  const recent = page.getByRole('region', { name: t('home.recent.title') });
  await expect(recent.getByRole('article')).toHaveCount(8);

  await recent
    .getByRole('button', { name: t('clips.menu.open', { title: 'Clip número 0' }), exact: true })
    .click();
  await expect(page.getByRole('button', { name: t('clips.menu.copyLink') })).toBeVisible();
  await page.keyboard.press('Escape');

  await recent.getByRole('link', { name: 'Clip número 0' }).click();
  await expect(page).toHaveURL('/clip/clip-0');
});

test('signed out, the clips of the day turn with the arrows and nothing is recommended', async ({
  page,
}) => {
  await page.goto('/');

  const daily = page.getByRole('region', { name: t('home.daily.title') });
  await daily.getByRole('button', { name: t('clips.carousel.next') }).click();
  await daily
    .getByRole('link', { name: t('clips.carousel.play', { title: 'Clip número 8' }) })
    .click({ trial: true });
  await expect(page.getByRole('region', { name: t('home.recommended.title') })).toHaveCount(0);

  await daily.getByRole('link').click();
  await expect(page).toHaveURL('/clip/clip-8');
});

test('the home leads to the library', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('link', { name: t('home.library.linkWithCount', { count: '1.210' }) })
    .click();
  await expect(page).toHaveURL('/biblioteca');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t('library.title'));
});

test('on a tablet the menu opens over the page, and Escape returns to its button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');

  const open = page.getByRole('button', { name: t('nav.openMenu') });
  await open.click();
  const menu = page.getByRole('dialog', { name: t('nav.label') });
  await expect(menu).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await menu.getByRole('link', { name: t('nav.items.library') }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL('/biblioteca');
});

test('on a phone, folding a section leaves its first clip', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const title = t('home.recent.title');
  const clips = page.getByRole('region', { name: title }).getByRole('article');
  await expect(clips).toHaveCount(8);

  await page.getByRole('button', { name: t('home.section.collapse', { section: title }) }).click();
  await expect(clips).toHaveCount(1);

  await page.getByRole('button', { name: t('home.section.expand', { section: title }) }).click();
  await expect(clips).toHaveCount(8);
});

test('on a wide screen the sidebar folds, and stays folded', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  // Only the full sidebar names each place to explore.
  const categories = page.getByRole('link', { name: t('nav.items.categories') });
  await expect(categories).toBeVisible();

  await page.getByRole('button', { name: t('nav.toggleMenu') }).click();
  await expect(categories).toBeHidden();

  await page.reload();
  await expect(page.getByRole('link', { name: t('nav.items.library'), exact: true })).toBeVisible();
  await expect(categories).toBeHidden();
});
