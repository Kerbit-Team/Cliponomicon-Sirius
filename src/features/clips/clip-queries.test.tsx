import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';

import { createHandlers } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { makeVideo } from '@/test/mocks/videos';
import { endSession, startSession } from '@/test/session';

import {
  useClipTotal,
  useDailyClips,
  useMarkSeen,
  useRecentClips,
  useUnseenClips,
} from './clip-queries';

const videos = [
  makeVideo({ id: 'old', created_at: '2026-10-01T00:00:00', favorite_count: 9 }),
  makeVideo({ id: 'new', created_at: '2026-12-01T00:00:00', favorite_count: 1 }),
  makeVideo({ id: 'seen', created_at: '2026-11-01T00:00:00', favorite_count: 20, seen: true }),
  makeVideo({ id: 'pending', created_at: '2026-12-02T00:00:00', processing_status: 'pending' }),
];

function renderClipHook<Result>(hook: () => Result) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
}

const ids = (clips: readonly { id: string }[] | undefined) => clips?.map((clip) => clip.id);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  startSession('token');
  server.use(...createHandlers(videos));
});
afterEach(() => {
  act(endSession);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('useRecentClips', () => {
  it('lists the last uploads first, without the ones still being processed', async () => {
    const { result } = renderClipHook(() => ({ row: useRecentClips(8), total: useClipTotal(8) }));

    await waitFor(() =>
      expect(ids(result.current.row.data?.clips)).toEqual(['new', 'seen', 'old']),
    );
    expect(result.current.total).toBe(4);
  });

  it('shows as many as it is asked for', async () => {
    const many = Array.from({ length: 12 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    server.use(...createHandlers(many));

    const { result } = renderClipHook(() => useRecentClips(4));
    await waitFor(() => expect(result.current.data?.clips).toHaveLength(4));
  });

  it('tells «there are no clips» from «none of these can be played yet»', async () => {
    const ready = Array.from({ length: 12 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    const unready = Array.from({ length: 16 }, (_, index) =>
      makeVideo({
        id: `unready-${index}`,
        created_at: '2026-12-20T00:00:00',
        processing_status: index % 2 === 0 ? 'pending' : 'failed',
      }),
    );
    server.use(...createHandlers([...ready, ...unready]));
    const { result } = renderClipHook(() => useRecentClips(8));
    await waitFor(() => expect(result.current.data).toEqual({ clips: [], isUnready: true }));

    server.use(...createHandlers([]));
    const { result: none } = renderClipHook(() => useRecentClips(8));
    await waitFor(() => expect(none.current.data).toEqual({ clips: [], isUnready: false }));
  });
});

describe('useUnseenClips', () => {
  it('lists only what is unseen, most favourited first', async () => {
    const { result } = renderClipHook(() => useUnseenClips(8));
    await waitFor(() => expect(ids(result.current.data?.clips)).toEqual(['old', 'new']));
  });
});

describe('useDailyClips', () => {
  it('shows five at most', async () => {
    const many = Array.from({ length: 12 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    server.use(...createHandlers(many));

    const { result } = renderClipHook(useDailyClips);
    await waitFor(() => expect(result.current.data?.clips).toHaveLength(5));
  });
});

describe('useMarkSeen', () => {
  function useRows() {
    return {
      unseen: useUnseenClips(8).data?.clips,
      recent: useRecentClips(8).data?.clips,
      daily: useDailyClips().data?.clips,
      seen: useMarkSeen(),
    };
  }

  it('marks only the clips it is given, and refreshes every row', async () => {
    // Six, because the carousel of the example data starts at the sixth.
    const six = Array.from({ length: 6 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    server.use(...createHandlers(six));
    const { result } = renderClipHook(useRows);
    await waitFor(() => expect(result.current.unseen).toHaveLength(6));
    await waitFor(() => expect(result.current.recent).toHaveLength(6));
    await waitFor(() => expect(ids(result.current.daily)).toEqual(['clip-5']));
    expect(result.current.daily?.[0]?.isSeen).toBe(false);

    act(() => result.current.seen.markSeen(['clip-5']));

    await waitFor(() => expect(result.current.unseen).toHaveLength(5));
    await waitFor(() =>
      expect(ids(result.current.recent?.filter((clip) => clip.isSeen))).toEqual(['clip-5']),
    );
    await waitFor(() => expect(result.current.daily?.[0]?.isSeen).toBe(true));
  });

  it('marks every clip when it is told so', async () => {
    const { result } = renderClipHook(useRows);
    await waitFor(() => expect(ids(result.current.unseen)).toEqual(['old', 'new']));

    act(() => result.current.seen.markSeen('all'));

    await waitFor(() => expect(ids(result.current.unseen)).toEqual([]));
  });
});
