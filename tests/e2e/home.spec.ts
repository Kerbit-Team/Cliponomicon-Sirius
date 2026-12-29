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
  await expect(page.getByRole('menuitem', { name: t('clips.menu.copyLink') })).toBeVisible();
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

test('a clip that cannot be drawn only breaks its section, and it is logged', async ({ page }) => {
  const logged: string[] = [];
  page.on('console', (message) => message.type() === 'error' && logged.push(message.text()));
  const broken = makeVideo({ id: 'broken', title: 'Roto', created_at: 'yesterday' });
  await page.route('**/api/videos?*', (route) =>
    route.fulfill({ json: { items: [broken], total: 1, limit: 16, offset: 0 } }),
  );
  await page.goto('/');

  await expect(page.getByRole('region', { name: t('home.recent.title') })).toContainText(
    t('home.loadError.body'),
  );
  await expect(
    page.getByRole('region', { name: t('home.daily.title') }).getByRole('link'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: t('nav.items.library'), exact: true })).toBeVisible();
  expect(logged.filter((text) => text.includes('[sirius] render'))).toHaveLength(1);
});

test('a text that does not fit shows whole on hover, and the date is always there', async ({
  page,
}) => {
  const title = 'Un título que no cabe en dos líneas de una card. '.repeat(5).trim();
  const username = 'nombre_larguisimo'.repeat(6).slice(0, 100);
  const long = makeVideo({
    id: 'long',
    title,
    owner: { id: 'user-long', username, display_name: null },
    source_created_at: '2026-11-08T12:00:00',
    seen: true,
  });
  await page.route('**/api/videos?*', (route) =>
    route.fulfill({
      json: {
        items: [long, makeVideo({ id: 'short', title: 'Corto' })],
        total: 2,
        limit: 16,
        offset: 0,
      },
    }),
  );
  await page.goto('/');
  const recent = page.getByRole('region', { name: t('home.recent.title') });
  const [longCard, shortCard] = [
    recent.getByRole('article').nth(0),
    recent.getByRole('article').nth(1),
  ];

  // The whole byline fits in its box: nothing of it is cut.
  const byline = longCard.getByText('8 nov 2026');
  await expect(byline).toBeVisible();
  expect(await byline.evaluate((text) => text.scrollWidth <= text.clientWidth)).toBe(true);

  const tooltip = page.locator('[data-slot="tooltip-content"][data-open]');
  await longCard.getByRole('link').hover();
  await expect(tooltip).toHaveText(title);

  await longCard.getByRole('img', { name: t('clips.marks.seen') }).hover();
  await expect(tooltip).toHaveText(t('clips.marks.seen'));

  await shortCard.getByRole('link').hover();
  await expect(tooltip).toBeHidden();
});
