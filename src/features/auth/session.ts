import { useSyncExternalStore } from 'react';

import { useMeAuthMeGet } from '@/shared/api/generated/auth/auth';
import type { AppModulesAccountsEntrypointsAuthSchemasUserResponse } from '@/shared/api/generated/model';
import { setAccessTokenProvider } from '@/shared/api/http';

/**
 * Who is using the app. The only module that holds the access token: `http()` asks for it here.
 *
 * Seam: nothing signs a person in yet, so outside the example data there is never a session. The
 * token lives in memory; where it will be kept is open in docs/notes/backend.md.
 */
let accessToken: string | null = null;
const listeners = new Set<() => void>();

setAccessTokenProvider(() => accessToken);

export function setAccessToken(token: string | null): void {
  accessToken = token;
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export interface SessionUser {
  id: string;
  username: string;
}

function toSessionUser(user: AppModulesAccountsEntrypointsAuthSchemasUserResponse): SessionUser {
  return { id: user.id, username: user.username };
}

/** The signed-in person, or `null`: signed out, still loading, or a session that failed. */
export function useSession(): SessionUser | null {
  const hasToken = useSyncExternalStore(subscribe, () => accessToken !== null);
  const { data } = useMeAuthMeGet({ query: { enabled: hasToken, select: toSessionUser } });
  return hasToken ? (data ?? null) : null;
}
