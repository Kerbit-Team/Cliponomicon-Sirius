import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetRuntimeConfig } from '@/shared/config/runtime-config';

import {
  ApiError,
  DEFAULT_TIMEOUT_MS,
  http,
  normalizeErrorBody,
  resolveApiUrl,
  setAccessTokenProvider,
} from './http';

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
}

// Anything that is not a Response is a rejection: jsdom's DOMException is not an Error.
function stubFetch(response: Response | Error | DOMException) {
  const fetchMock = vi.fn<typeof fetch>(() =>
    response instanceof Response ? Promise.resolve(response) : Promise.reject(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function sentHeaders(fetchMock: ReturnType<typeof stubFetch>): Headers {
  return new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
}

async function captureError(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) {
      return error;
    }
    throw error;
  }
  throw new Error('Expected the request to reject');
}

afterEach(() => {
  setAccessTokenProvider(() => null);
  delete window.__SIRIUS_CONFIG__;
  resetRuntimeConfig();
});

describe('resolveApiUrl', () => {
  it('prefixes the API base URL without doubling slashes', () => {
    window.__SIRIUS_CONFIG__ = { apiBaseUrl: '/api/' };
    expect(resolveApiUrl('/videos')).toBe('/api/videos');
    expect(resolveApiUrl('videos/1/stream')).toBe('/api/videos/1/stream');
  });

  it('leaves an absolute URL untouched', () => {
    expect(resolveApiUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });
});

describe('http', () => {
  it('resolves to the parsed JSON body', async () => {
    const fetchMock = stubFetch(jsonResponse({ items: [], total: 0 }));

    await expect(http('/videos')).resolves.toEqual({ items: [], total: 0 });
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/videos');
    expect(sentHeaders(fetchMock).get('Accept')).toBe('application/json');
  });

  it('resolves to undefined for an empty 204', async () => {
    stubFetch(new Response(null, { status: 204 }));
    await expect(http('/videos/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('sends no Authorization header while anonymous', async () => {
    const fetchMock = stubFetch(jsonResponse({}));
    await http('/videos');
    expect(sentHeaders(fetchMock).has('Authorization')).toBe(false);
  });

  it('adds the bearer token the auth seam provides', async () => {
    const fetchMock = stubFetch(jsonResponse({}));
    setAccessTokenProvider(() => 'token-123');

    await http('/auth/me');
    expect(sentHeaders(fetchMock).get('Authorization')).toBe('Bearer token-123');
  });

  it('does not override an Authorization header the caller set', async () => {
    const fetchMock = stubFetch(jsonResponse({}));
    setAccessTokenProvider(() => 'token-123');

    await http('/auth/me', { headers: { Authorization: 'Bearer other' } });
    expect(sentHeaders(fetchMock).get('Authorization')).toBe('Bearer other');
  });

  it('rejects with the string detail as message', async () => {
    stubFetch(
      jsonResponse(
        { detail: 'Video is not ready' },
        { status: 409, headers: { 'X-Request-ID': 'req-1' } },
      ),
    );

    const error = await captureError(http('/videos/1/stream'));
    expect(error.status).toBe(409);
    expect(error.message).toBe('Video is not ready');
    expect(error.requestId).toBe('req-1');
    expect(error.fieldErrors).toEqual([]);
  });

  it('rejects with field errors for a validation array', async () => {
    stubFetch(
      jsonResponse(
        {
          detail: [
            { loc: ['body', 'title'], msg: 'Field required', type: 'missing' },
            { loc: ['query', 'limit'], msg: 'Input should be less than 100', type: 'max' },
          ],
        },
        { status: 422 },
      ),
    );

    const error = await captureError(http('/videos', { method: 'POST' }));
    expect(error.status).toBe(422);
    expect(error.fieldErrors).toEqual([
      { path: 'title', message: 'Field required' },
      { path: 'limit', message: 'Input should be less than 100' },
    ]);
    expect(error.message).toBe('Field required; Input should be less than 100');
  });

  it('rejects with the message of an object detail and keeps the object', async () => {
    const detail = { message: 'Video is too large', size_bytes: 10, limit_bytes: 5 };
    stubFetch(jsonResponse({ detail }, { status: 413 }));

    const error = await captureError(http('/videos', { method: 'POST' }));
    expect(error.message).toBe('Video is too large');
    expect(error.detail).toEqual(detail);
  });

  it('falls back to the status when the body is not JSON', async () => {
    stubFetch(new Response('<html>Bad Gateway</html>', { status: 502 }));

    const error = await captureError(http('/videos'));
    expect(error.status).toBe(502);
    expect(error.message).toBe('HTTP 502');
  });

  it('rejects with status 0 on a network failure', async () => {
    stubFetch(new TypeError('Failed to fetch'));

    const error = await captureError(http('/videos'));
    expect(error.status).toBe(0);
    expect(error.cause).toBeInstanceOf(TypeError);
  });

  it('lets an abort through untouched', async () => {
    stubFetch(new DOMException('Aborted', 'AbortError'));
    await expect(http('/videos')).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('the time limit of http', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** A backend that takes the request and never answers. Like the browser, it obeys the signal. */
  function stubSilentBackend() {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(
        (_url, init) => new Promise((_resolve, reject) => onAbort(init?.signal, reject)),
      ),
    );
  }

  function onAbort(signal: AbortSignal | null | undefined, reject: (reason: unknown) => void) {
    if (signal?.aborted) {
      reject(signal.reason);
    }
    signal?.addEventListener('abort', () => reject(signal.reason));
  }

  it('gives up on a backend that does not answer, as on a network failure', async () => {
    stubSilentBackend();
    const settled = vi.fn();
    const failure = captureError(http('/videos').finally(settled));

    await vi.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS - 1);
    expect(settled).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    const error = await failure;
    expect(error.status).toBe(0);
    expect(error.cause).toMatchObject({ name: 'TimeoutError' });
  });

  it('gives up on an answer that starts and never ends', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>((_url, init) => {
        const body = new ReadableStream({
          start: (controller) => onAbort(init?.signal, (reason) => controller.error(reason)),
        });
        return Promise.resolve(new Response(body));
      }),
    );
    const failure = captureError(http('/videos'));

    await vi.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS);
    expect((await failure).cause).toMatchObject({ name: 'TimeoutError' });
  });

  it('waits as long as the request asks for', async () => {
    stubSilentBackend();
    const settled = vi.fn();
    const failure = captureError(http('/videos', { timeoutMs: 60_000 }).finally(settled));

    await vi.advanceTimersByTimeAsync(59_999);
    expect(settled).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect((await failure).status).toBe(0);
  });

  it('still obeys the signal of the caller, before and during the request', async () => {
    stubSilentBackend();
    const caller = new AbortController();
    const during = http('/videos', { signal: caller.signal });
    caller.abort();

    await expect(during).rejects.toMatchObject({ name: 'AbortError' });
    await expect(http('/videos', { signal: caller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });

  it('leaves no timer behind once it has the answer', async () => {
    stubFetch(jsonResponse({}));
    await http('/videos');
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('normalizeErrorBody', () => {
  it('reads a machine code when the backend sends one', () => {
    const normalized = normalizeErrorBody({ code: 'video_not_ready', detail: 'Not ready' }, 409);
    expect(normalized.code).toBe('video_not_ready');
  });

  it('keeps the whole location when it has no FastAPI prefix', () => {
    const normalized = normalizeErrorBody({ detail: [{ loc: ['tags', 0], msg: 'Too long' }] }, 422);
    expect(normalized.fieldErrors).toEqual([{ path: 'tags.0', message: 'Too long' }]);
  });

  it('falls back to the status for an unknown shape', () => {
    expect(normalizeErrorBody({ detail: { size: 1 } }, 400).message).toBe('HTTP 400');
    expect(normalizeErrorBody(undefined, 500).message).toBe('HTTP 500');
  });
});
