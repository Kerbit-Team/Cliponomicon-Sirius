import { act, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { t } from '@/shared/i18n';
import { createHandlers } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { makeVideo } from '@/test/mocks/videos';
import { renderAtHome } from '@/test/render';
import { endSession, startSession } from '@/test/session';

import { HomePage } from './HomePage';

const videos = Array.from({ length: 12 }, (_, index) =>
  makeVideo({ id: `clip-${index}`, title: `Clip ${index}`, favorite_count: 12 - index }),
);

const recentAnswer = { items: videos, total: 12, limit: 16, offset: 0 };

const daily = t('home.daily.title');
const recommended = t('home.recommended.title');
const recent = t('home.recent.title');

const section = (name: string) => screen.findByRole('region', { name });
const foldOf = (name: string) =>
  screen.queryByRole('button', { name: t('home.section.collapse', { section: name }) });

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => server.use(...createHandlers(videos)));
afterEach(() => {
  act(endSession);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('HomePage', () => {
  it('signed out, shows the clips of the day and the recent ones, and no more', async () => {
    renderAtHome(<HomePage />);

    const recentClips = await section(recent);
    await waitFor(() => expect(within(recentClips).getAllByRole('article')).toHaveLength(8));
    expect(await within(await section(daily)).findByRole('link')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: recommended })).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: t('home.title') })).toBeInTheDocument();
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
    // Nothing to fold either.
    expect(foldOf(recent)).toBeNull();
  });

  it('does not say there are no clips when they are only not ready', async () => {
    startSession('token');
    const unready = Array.from({ length: 16 }, (_, index) =>
      makeVideo({
        id: `unready-${index}`,
        created_at: '2026-12-20T00:00:00',
        favorite_count: 50,
        processing_status: 'processing',
      }),
    );
    server.use(...createHandlers([...unready, ...videos]));
    renderAtHome(<HomePage />);

    await waitFor(() => expect(screen.getAllByText(t('home.unready'))).toHaveLength(2));
    for (const name of [recent, recommended]) {
      expect(await section(name)).toHaveTextContent(t('home.unready'));
    }
    expect(screen.queryByText(t('home.recent.empty'))).toBeNull();
    expect(screen.queryByText(t('home.recommended.allSeen.title'))).toBeNull();
  });

  it('keeps a failed request inside its section, and retries only that one', async () => {
    server.use(http.get('/api/carousel', () => HttpResponse.json({ detail: '' }, { status: 500 })));
    const { user } = renderAtHome(<HomePage />);

    const dailyClips = await section(daily);
    expect(await within(dailyClips).findByRole('alert')).toHaveTextContent(
      t('home.loadError.body'),
    );
    const recentClips = await section(recent);
    await waitFor(() => expect(within(recentClips).getAllByRole('article')).toHaveLength(8));

    server.use(...createHandlers(videos));
    await user.click(within(dailyClips).getByRole('button', { name: t('home.loadError.retry') }));
    expect(await within(dailyClips).findByRole('link')).toBeInTheDocument();
  });

  it('keeps a clip that cannot be drawn inside its section, until it can', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = makeVideo({ id: 'broken', created_at: 'yesterday' });
    const carousel = vi.fn<() => undefined>();
    server.use(
      // Answers nothing: the next handler does.
      http.get('/api/carousel', () => carousel()),
      http.get('/api/videos', () =>
        HttpResponse.json({ items: [broken], total: 1, limit: 16, offset: 0 }),
      ),
    );
    const { user } = renderAtHome(<HomePage />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(t('home.loadError.body'));
    expect(await section(recent)).toContainElement(alert);
    expect(await within(await section(daily)).findByRole('link')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t('home.library.link') })).toBeInTheDocument();

    server.use(http.get('/api/videos', () => HttpResponse.json(recentAnswer)));
    await user.click(
      within(await section(recent)).getByRole('button', { name: t('home.loadError.retry') }),
    );
    await waitFor(async () =>
      expect(within(await section(recent)).getAllByRole('article')).toHaveLength(8),
    );
    // The other sections were fine: their data is not asked for again.
    expect(carousel).toHaveBeenCalledTimes(1);
  });
});

describe('Recomendados', () => {
  beforeEach(() => startSession('token'));

  const mark = { name: t('clips.markSeen.action') };
  const accept = { name: t('clips.markSeen.confirm.accept') };
  const cancel = { name: t('clips.markSeen.confirm.cancel') };

  /** The section, once it is known who is there: until then another one keeps its place. */
  async function unseenClips() {
    await screen.findByRole('button', mark);
    return within(await section(recommended));
  }

  it('keeps its place while it is not known who it is', async () => {
    server.use(
      http.get('/api/auth/me', async () => {
        await delay('infinite');
      }),
    );
    renderAtHome(<HomePage />);

    expect(await section(recommended)).toBeInTheDocument();
    expect(screen.queryByRole('button', mark)).toBeNull();
  });

  it('still has its clips when the backend could not say who it is', async () => {
    server.use(http.get('/api/auth/me', () => HttpResponse.json({ detail: '' }, { status: 500 })));
    renderAtHome(<HomePage />);

    const unseen = await unseenClips();
    expect(unseen.getAllByRole('article')).toHaveLength(8);
  });

  it('marks only the clips on show, once confirmed, and brings the next ones', async () => {
    const { user } = renderAtHome(<HomePage />);
    const unseen = await unseenClips();
    expect(unseen.getAllByRole('article')).toHaveLength(8);

    await user.click(unseen.getByRole('button', mark));
    await user.click(await screen.findByRole('button', cancel));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(unseen.getAllByRole('article')).toHaveLength(8);

    await user.click(unseen.getByRole('button', mark));
    await user.click(await screen.findByRole('button', accept));
    await waitFor(() =>
      expect(
        unseen.getAllByRole('heading', { level: 3 }).map((title) => title.textContent),
      ).toEqual(['Clip 8', 'Clip 9', 'Clip 10', 'Clip 11']),
    );

    await user.click(unseen.getByRole('button', mark));
    await user.click(await screen.findByRole('button', accept));
    expect(await unseen.findByText(t('home.recommended.allSeen.title'))).toBeInTheDocument();
    expect(unseen.queryByRole('button', mark)).toBeNull();
    expect(foldOf(recommended)).toBeNull();
  });

  it('says so when it could not mark them, and keeps the clips', async () => {
    server.use(
      http.post('/api/videos/seen', () => HttpResponse.json({ detail: '' }, { status: 500 })),
    );
    const { user } = renderAtHome(<HomePage />);
    const unseen = await unseenClips();

    await user.click(unseen.getByRole('button', mark));
    await user.click(await screen.findByRole('button', accept));

    expect(await unseen.findByRole('alert')).toHaveTextContent(t('clips.markSeen.error'));
    expect(unseen.getAllByRole('article')).toHaveLength(8);
  });
});
