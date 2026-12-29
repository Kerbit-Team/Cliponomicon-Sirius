import { getRuntimeConfig } from '@/shared/config/runtime-config';

/**
 * The one place the app talks HTTP to the backend. The client Orval generates calls `http()` as
 * its mutator, and hand-written calls use it too. It prefixes the instance's API base URL, adds
 * the bearer token, and turns every failure into an `ApiError`, whatever shape the backend gave
 * its `detail` (a string, a validation array or an object).
 */

export interface ApiFieldError {
  /** Dotted path of the offending field, without FastAPI's leading `body` / `query`. */
  path: string;
  message: string;
}

interface ApiErrorInit {
  status: number;
  message: string;
  code?: string | undefined;
  detail?: unknown;
  fieldErrors?: readonly ApiFieldError[];
  requestId?: string | undefined;
  cause?: unknown;
}

export class ApiError extends Error {
  /** HTTP status, or 0 when no whole response arrived (network failure or time limit). */
  readonly status: number;
  /** Machine-readable code, once the backend sends one. Undefined today. */
  readonly code: string | undefined;
  /** The backend's `detail` as received, for callers that need more than the message. */
  readonly detail: unknown;
  readonly fieldErrors: readonly ApiFieldError[];
  readonly requestId: string | undefined;

  constructor(init: ApiErrorInit) {
    super(init.message, { cause: init.cause });
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.detail = init.detail;
    this.fieldErrors = init.fieldErrors ?? [];
    this.requestId = init.requestId;
  }
}

// --- Auth seam -----------------------------------------------------------------------------
// The auth feature registers how to obtain the current access token. Until it exists, every
// request goes out anonymous. Refreshing an expired token on a 401 will hook in here as well.
type AccessTokenProvider = () => string | null;

let accessTokenProvider: AccessTokenProvider = () => null;

export function setAccessTokenProvider(provider: AccessTokenProvider): void {
  accessTokenProvider = provider;
}
// -------------------------------------------------------------------------------------------

const ABSOLUTE_URL = /^[a-z][a-z\d+.-]*:\/\//i;
const FASTAPI_LOCATIONS = new Set(['body', 'query', 'path', 'header', 'cookie']);

/** Prefixes a backend path (`/videos`, or a `playback_url` it returned) with the API base URL. */
export function resolveApiUrl(path: string): string {
  if (ABSOLUTE_URL.test(path)) {
    return path;
  }
  const base = getRuntimeConfig().apiBaseUrl.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toFieldError(item: unknown): ApiFieldError | undefined {
  if (!isRecord(item) || typeof item.msg !== 'string') {
    return undefined;
  }
  const location = Array.isArray(item.loc) ? item.loc.map(String) : [];
  const first = location[0];
  const path = first !== undefined && FASTAPI_LOCATIONS.has(first) ? location.slice(1) : location;
  return { path: path.join('.'), message: item.msg };
}

/** Reduces an error body to one message and a list of field errors. */
export function normalizeErrorBody(
  body: unknown,
  status: number,
): Pick<ApiErrorInit, 'message' | 'code' | 'detail' | 'fieldErrors'> {
  const fallback = `HTTP ${status}`;
  const detail = isRecord(body) && 'detail' in body ? body.detail : body;
  const code = isRecord(body) && typeof body.code === 'string' ? body.code : undefined;

  // A bare text body (an HTML error page from a proxy) is not a message from the API.
  if (typeof body === 'string') {
    return { message: fallback, code, detail, fieldErrors: [] };
  }

  if (typeof detail === 'string') {
    return { message: detail.trim() || fallback, code, detail, fieldErrors: [] };
  }

  if (Array.isArray(detail)) {
    const fieldErrors = detail.map(toFieldError).filter((error) => error !== undefined);
    const message = fieldErrors.map((error) => error.message).join('; ') || fallback;
    return { message, code, detail, fieldErrors };
  }

  if (isRecord(detail) && typeof detail.message === 'string') {
    return { message: detail.message, code, detail, fieldErrors: [] };
  }

  return { message: fallback, code, detail, fieldErrors: [] };
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }
  const text = await response.text();
  if (text === '') {
    return undefined;
  }
  const contentType = response.headers.get('Content-Type') ?? '';
  if (!contentType.includes('json')) {
    return text;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function isAbortError(error: unknown): boolean {
  return isRecord(error) && error.name === 'AbortError';
}

/**
 * How long a request may take, reading its body included. A read is tried three times, with 1 s
 * and 2 s between tries (src/app/query-client.ts), so a screen says it failed after 27 s at most.
 */
export const DEFAULT_TIMEOUT_MS = 8_000;

interface HttpInit extends RequestInit {
  /** For a request that is slow by nature, such as an upload. */
  timeoutMs?: number;
}

/**
 * Runs `send` with a signal that aborts when the caller cancels or when the time is up.
 * `AbortSignal.any` would do it, but it needs Safari 17.4.
 */
async function withTimeLimit<T>(
  send: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  callerSignal: AbortSignal | null | undefined,
): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort(callerSignal?.reason);
  const timer = setTimeout(
    () => controller.abort(new DOMException(`No answer in ${timeoutMs} ms`, 'TimeoutError')),
    timeoutMs,
  );
  if (callerSignal?.aborted) {
    cancel();
  }
  callerSignal?.addEventListener('abort', cancel);
  try {
    return await send(controller.signal);
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener('abort', cancel);
  }
}

/**
 * Sends a request to the backend and resolves to its parsed body (`undefined` for an empty one).
 * Rejects with an `ApiError` on a non-2xx status, a network failure or an answer that takes too
 * long; a request the caller aborted rejects with the browser's own `AbortError`, so TanStack
 * Query can tell a cancellation apart.
 */
export async function http<T>(
  path: string,
  { timeoutMs = DEFAULT_TIMEOUT_MS, signal: callerSignal, ...init }: HttpInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  const token = accessTokenProvider();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  let body: unknown;
  try {
    [response, body] = await withTimeLimit(
      async (signal) => {
        const answer = await fetch(resolveApiUrl(path), { ...init, headers, signal });
        return [answer, await readBody(answer)] as const;
      },
      timeoutMs,
      callerSignal,
    );
  } catch (cause) {
    if (isAbortError(cause)) {
      throw cause;
    }
    throw new ApiError({ status: 0, message: 'Network request failed', cause });
  }

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      requestId: response.headers.get('X-Request-ID') ?? undefined,
      ...normalizeErrorBody(body, response.status),
    });
  }
  return body as T;
}
