import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { exampleUser } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';

import { endSession, onPersonChange, renewSession, startSession, useSession } from './session';

function renderSession() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(useSession, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  act(endSession);
  server.resetHandlers();
});
afterAll(() => server.close());

describe('useSession', () => {
  it('without a token there is nobody, and nothing is asked', () => {
    // Any request would fail the test: the server has no handler for it.
    expect(renderSession().result.current).toEqual({ status: 'anonymous' });
  });

  it('is loading until the backend says who it is', async () => {
    server.use(
      http.get('/api/auth/me', async () => {
        await delay(20);
        return HttpResponse.json(exampleUser);
      }),
    );
    const { result } = renderSession();

    act(() => startSession('token'));
    expect(result.current).toEqual({ status: 'loading' });
    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'signed-in',
        user: { id: exampleUser.id, username: 'ada' },
      }),
    );

    act(endSession);
    expect(result.current).toEqual({ status: 'anonymous' });
  });

  it('takes a token the backend does not recognise for nobody', async () => {
    server.use(
      http.get('/api/auth/me', () => HttpResponse.json({ detail: 'Expired' }, { status: 401 })),
    );
    const { result } = renderSession();

    act(() => startSession('expired'));
    await waitFor(() => expect(result.current).toEqual({ status: 'anonymous' }));
  });

  it.each([
    ['the backend fails', () => HttpResponse.json({ detail: '' }, { status: 500 })],
    ['the network fails', () => HttpResponse.error()],
  ])('does not take somebody for nobody when %s', async (_name, answer) => {
    server.use(http.get('/api/auth/me', answer));
    const { result } = renderSession();

    act(() => startSession('token'));
    await waitFor(() => expect(result.current).toEqual({ status: 'unknown' }));
  });
});

describe('onPersonChange', () => {
  it('tells when somebody signs in or out, not when a token is renewed', () => {
    const listener = vi.fn();
    const stop = onPersonChange(listener);

    act(() => startSession('one'));
    expect(listener).toHaveBeenCalledTimes(1);
    act(() => renewSession('two'));
    expect(listener).toHaveBeenCalledTimes(1);
    act(endSession);
    expect(listener).toHaveBeenCalledTimes(2);

    stop();
    act(() => startSession('three'));
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
