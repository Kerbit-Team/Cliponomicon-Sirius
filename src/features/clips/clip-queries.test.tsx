import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';

import { setAccessToken } from '@/features/auth';
import { createHandlers } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { makeVideo } from '@/test/mocks/videos';

import {
  useClipTotal,
  useDailyClips,
  useMarkAllSeen,
  useRecentClips,
  useUnseenClips,
} from './clip-queries';

const videos = [
  makeVideo({ id: 'old', created_at: '2026-10-01T00:00:00', favorite_count: 9 }),
  makeVideo({ id: 'new', created_at: '2026-12-01T00:00:00', favorite_count: 1 }),
  makeVideo({ id: 'seen', created_at: '2026-11-01T00:00:00', favorite_count: 20, is_seen: true }),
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
  setAccessToken('token');
  server.use(...createHandlers(videos));
});
afterEach(() => {
  setAccessToken(null);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('useRecentClips', () => {
  it('lists the last uploads first, without the ones still being processed', async () => {
    const { result } = renderClipHook(() => ({ clips: useRecentClips(), total: useClipTotal() }));

    await waitFor(() => expect(ids(result.current.clips.data)).toEqual(['new', 'seen', 'old']));
    expect(result.current.total).toBe(4);
  });

  it('shows eight at most', async () => {
    const many = Array.from({ length: 12 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    server.use(...createHandlers(many));

    const { result } = renderClipHook(useRecentClips);
    await waitFor(() => expect(result.current.data).toHaveLength(8));
  });
});

describe('useUnseenClips', () => {
  it('lists only what is unseen, most favourited first', async () => {
    const { result } = renderClipHook(useUnseenClips);
    await waitFor(() => expect(ids(result.current.data)).toEqual(['old', 'new']));
  });
});

describe('useDailyClips', () => {
  it('shows five at most', async () => {
    const many = Array.from({ length: 12 }, (_, index) => makeVideo({ id: `clip-${index}` }));
    server.use(...createHandlers(many));

    const { result } = renderClipHook(useDailyClips);
    await waitFor(() => expect(result.current.data).toHaveLength(5));
  });
});

describe('useMarkAllSeen', () => {
  it('empties the unseen list, and undo brings back only what it marked', async () => {
    const { result } = renderClipHook(() => ({ unseen: useUnseenClips(), seen: useMarkAllSeen() }));
    await waitFor(() => expect(ids(result.current.unseen.data)).toEqual(['old', 'new']));
    expect(result.current.seen.canUndo).toBe(false);

    act(() => result.current.seen.markAll());
    await waitFor(() => expect(ids(result.current.unseen.data)).toEqual([]));
    await waitFor(() => expect(result.current.seen.canUndo).toBe(true));

    act(() => result.current.seen.undo());
    // `seen` was already seen before, so it does not come back.
    await waitFor(() => expect(ids(result.current.unseen.data)).toEqual(['old', 'new']));
    await waitFor(() => expect(result.current.seen.canUndo).toBe(false));
  });
});
