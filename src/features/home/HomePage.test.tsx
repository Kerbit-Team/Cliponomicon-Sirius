import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { setAccessToken } from '@/features/auth';
import { t } from '@/shared/i18n';
import { createHandlers } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { makeVideo } from '@/test/mocks/videos';
import { renderAtHome } from '@/test/render';

import { HomePage } from './HomePage';

const videos = Array.from({ length: 12 }, (_, index) =>
  makeVideo({ id: `clip-${index}`, title: `Clip ${index}` }),
);

const section = (name: string) => screen.findByRole('region', { name });
const dialog = () => screen.queryByRole('dialog', { name: t('home.recommended.confirm.title') });

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => server.use(...createHandlers(videos)));
afterEach(() => {
  setAccessToken(null);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('HomePage', () => {
  it('signed out, shows the clips of the day and the recent ones, and recommends nothing', async () => {
    renderAtHome(<HomePage />);

    const recent = await section(t('home.recent.title'));
    await waitFor(() => expect(within(recent).getAllByRole('article')).toHaveLength(8));
    const daily = await section(t('home.daily.title'));
    expect(await within(daily).findByRole('link')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: t('home.recommended.title') })).toBeNull();
  });

  it('leads to the library with the number of clips there', async () => {
    const { user, path } = renderAtHome(<HomePage />);

    await user.click(
      await screen.findByRole('link', { name: t('home.library.linkWithCount', { count: 12 }) }),
    );
    await waitFor(() => expect(path()).toBe('/biblioteca'));
  });

  it('says so when there are no clips, and still leads to the library', async () => {
    server.use(...createHandlers([]));
    renderAtHome(<HomePage />);

    expect(await screen.findByText(t('home.daily.empty'))).toBeInTheDocument();
    expect(await screen.findByText(t('home.recent.empty'))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t('home.library.link') })).toBeInTheDocument();
  });

  it('keeps a failure inside its section, and retries only that one', async () => {
    server.use(http.get('/api/carousel', () => HttpResponse.json({ detail: '' }, { status: 500 })));
    const { user } = renderAtHome(<HomePage />);

    const daily = await section(t('home.daily.title'));
    expect(await within(daily).findByRole('alert')).toHaveTextContent(t('home.loadError.body'));
    const recent = await section(t('home.recent.title'));
    await waitFor(() => expect(within(recent).getAllByRole('article')).toHaveLength(8));

    server.use(...createHandlers(videos));
    await user.click(within(daily).getByRole('button', { name: t('home.loadError.retry') }));
    expect(await within(daily).findByRole('link')).toBeInTheDocument();
  });
});

describe('Recomendados', () => {
  beforeEach(() => setAccessToken('token'));

  const markAll = { name: t('home.recommended.markAll') };

  it('marks nothing as seen until the person confirms', async () => {
    const { user } = renderAtHome(<HomePage />);
    const recommended = await section(t('home.recommended.title'));

    await user.click(await within(recommended).findByRole('button', markAll));
    await user.click(
      within(dialog()!).getByRole('button', { name: t('home.recommended.confirm.cancel') }),
    );
    expect(dialog()).toBeNull();
    expect(within(recommended).getAllByRole('article')).toHaveLength(8);

    await user.click(within(recommended).getByRole('button', markAll));
    await user.click(
      within(dialog()!).getByRole('button', { name: t('home.recommended.confirm.accept') }),
    );
    expect(await within(recommended).findByRole('status')).toHaveTextContent(
      t('home.recommended.allSeen.title'),
    );
    expect(within(recommended).queryByRole('button', markAll)).toBeNull();
  });

  it('says so when it could not mark them, and keeps the clips', async () => {
    server.use(
      http.post('/api/videos/seen', () => HttpResponse.json({ detail: '' }, { status: 500 })),
    );
    const { user } = renderAtHome(<HomePage />);
    const recommended = await section(t('home.recommended.title'));

    await user.click(await within(recommended).findByRole('button', markAll));
    await user.click(
      within(dialog()!).getByRole('button', { name: t('home.recommended.confirm.accept') }),
    );

    expect(await within(recommended).findByRole('alert')).toHaveTextContent(
      t('home.recommended.markError'),
    );
    expect(within(recommended).getAllByRole('article')).toHaveLength(8);
  });
});
