import { useSyncExternalStore } from 'react';

import { useMeAuthMeGet } from '@/shared/api/generated/auth/auth';
import type { AppModulesAccountsEntrypointsAuthSchemasUserResponse } from '@/shared/api/generated/model';
import { ApiError, setAccessTokenProvider } from '@/shared/api/http';

/**
 * Who is using the app. The only module that holds the access token: `http()` asks for it here.
 * What changes the token stays inside this feature; the rest of the app reads `useSession()`.
 *
 * Seam: nothing signs a person in yet, so outside the example data there is never a session. The
 * token lives in memory; where it will be kept is open in docs/notes/backend.md.
 */
let accessToken: string | null = null;
const tokenListeners = new Set<() => void>();
const personListeners = new Set<() => void>();

setAccessTokenProvider(() => accessToken);

function setAccessToken(token: string | null): void {
  accessToken = token;
  tokenListeners.forEach((listener) => listener());
}

/** Somebody signs in: whatever was loaded for the person before stops being valid. */
export function startSession(token: string): void {
  setAccessToken(token);
  personListeners.forEach((listener) => listener());
}

/** A fresh token for the same person, whose data stays. */
export function renewSession(token: string): void {
  setAccessToken(token);
}

export function endSession(): void {
  setAccessToken(null);
  personListeners.forEach((listener) => listener());
}

/**
 * Calls `listener` when somebody signs in or out, not when a token is renewed. Returns how to
 * stop. The app uses it to forget the data of the person who left.
 */
export function onPersonChange(listener: () => void): () => void {
  personListeners.add(listener);
  return () => personListeners.delete(listener);
}

function subscribeToToken(listener: () => void): () => void {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}

export interface SessionUser {
  id: string;
  username: string;
}

/**
 * `loading` and `unknown` only happen with a token: while the backend says whose it is, and when
 * it could not say. In both there is most likely somebody, so nobody is asked to sign in.
 */
export type Session =
  | { status: 'loading' }
  | { status: 'unknown' }
  | { status: 'anonymous' }
  | { status: 'signed-in'; user: SessionUser };

const LOADING: Session = { status: 'loading' };
const UNKNOWN: Session = { status: 'unknown' };
const ANONYMOUS: Session = { status: 'anonymous' };

function toSession(user: AppModulesAccountsEntrypointsAuthSchemasUserResponse): Session {
  return { status: 'signed-in', user: { id: user.id, username: user.username } };
}

/** A token the backend does not recognise. Any other failure says nothing about the token. */
function isRejectedToken(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/** Who is signed in. */
export function useSession(): Session {
  const hasToken = useSyncExternalStore(subscribeToToken, () => accessToken !== null);
  const { data, error } = useMeAuthMeGet({ query: { enabled: hasToken, select: toSession } });
  if (!hasToken || isRejectedToken(error)) {
    return ANONYMOUS;
  }
  return data ?? (error ? UNKNOWN : LOADING);
}
