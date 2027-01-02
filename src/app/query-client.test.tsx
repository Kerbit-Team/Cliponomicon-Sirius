import { QueryClientProvider, useMutation, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http as mswHttp, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSession } from '@/features/auth';
import { useRecentClips } from '@/features/clips';
import { http } from '@/shared/api/http';
import { createHandlers, exampleUser } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { makeVideo } from '@/test/mocks/videos';
import { endSession, renewSession, startSession } from '@/test/session';

import { createQueryClient, forgetDataOnPersonChange } from './query-client';

function renderWithApp<Result>(hook: () => Result) {
  const queryClient = createQueryClient();
  const stop = forgetDataOnPersonChange(queryClient);
  const rendered = renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  return { ...rendered, stop };
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  act(endSession);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('when the person changes', () => {
  const people: Readonly<Record<string, string>> = { 'Bearer one': 'ada', 'Bearer two': 'linus' };
  let requests = 0;

  beforeEach(() => {
    requests = 0;
    server.use(
      mswHttp.get('/api/auth/me', ({ request }) => {
        const username = people[request.headers.get('Authorization') ?? ''] ?? 'renewed';
        return HttpResponse.json({ ...exampleUser, username });
      }),
      // Signed in, a private clip comes too.
      mswHttp.get('/api/videos', ({ request }) => {
        requests += 1;
        const ids = request.headers.has('Authorization') ? ['public', 'private'] : ['public'];
        return HttpResponse.json({
          items: ids.map((id) => makeVideo({ id })),
          total: ids.length,
          limit: 16,
          offset: 0,
        });
      }),
    );
  });

  const useBoth = () => ({ session: useSession(), recent: useRecentClips(8) });
  type Shown = ReturnType<typeof useBoth>;
  const ids = ({ recent }: Shown) => recent.data?.clips.map((clip) => clip.id);
  const username = ({ session }: Shown) =>
    session.status === 'signed-in' ? session.user.username : session.status;

  it('forgets who it was and what they could see', async () => {
    startSession('one');
    const { result, stop } = renderWithApp(useBoth);
    await waitFor(() => expect(username(result.current)).toBe('ada'));
    await waitFor(() => expect(ids(result.current)).toEqual(['public', 'private']));

    act(() => startSession('two'));
    await waitFor(() => expect(username(result.current)).toBe('linus'));

    act(endSession);
    expect(username(result.current)).toBe('anonymous');
    await waitFor(() => expect(ids(result.current)).toEqual(['public']));
    stop();
  });

  it('keeps everything when it is the same person with a new token', async () => {
    startSession('one');
    const { result, stop } = renderWithApp(useBoth);
    await waitFor(() => expect(username(result.current)).toBe('ada'));
    await waitFor(() => expect(ids(result.current)).toEqual(['public', 'private']));

    act(() => renewSession('one-renewed'));
    expect(username(result.current)).toBe('ada');
    expect(ids(result.current)).toEqual(['public', 'private']);
    expect(requests).toBe(1);
    stop();
  });
});

describe('when a request fails', () => {
  const failure = () =>
    HttpResponse.json(
      { detail: 'Token signature mismatch' },
      { status: 403, headers: { 'X-Request-ID': 'request-7' } },
    );

  it('logs what the backend said, once', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(mswHttp.get('/api/thing', failure), mswHttp.post('/api/thing', failure));
    const { result, stop } = renderWithApp(() => ({
      query: useQuery({ queryKey: ['/thing'], queryFn: () => http('/thing') }),
      mutation: useMutation({ mutationFn: () => http('/thing', { method: 'POST' }) }),
    }));

    await waitFor(() => expect(result.current.query.isError).toBe(true));
    expect(log).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining('Token signature mismatch'),
      expect.objectContaining({
        status: 403,
        detail: 'Token signature mismatch',
        requestId: 'request-7',
      }),
    );

    act(() => result.current.mutation.mutate());
    await waitFor(() => expect(result.current.mutation.isError).toBe(true));
    expect(log).toHaveBeenCalledTimes(2);
    stop();
  });

  it('asks again only when the answer could be another', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let attempts = 0;
    server.use(
      createHandlers()[0]!,
      mswHttp.get('/api/thing', () => {
        attempts += 1;
        return failure();
      }),
    );
    const { result, stop } = renderWithApp(() =>
      useQuery({ queryKey: ['/thing'], queryFn: () => http('/thing') }),
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(attempts).toBe(1);
    stop();
  });
});
