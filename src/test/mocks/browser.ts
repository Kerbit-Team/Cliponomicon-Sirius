import { setupWorker } from 'msw/browser';

import { setAccessToken } from '@/features/auth';
import { setAvailable } from '@/shared/api/proposed';

import { createHandlers } from './handlers';

/**
 * The example data of `./run dev`: a service worker answers `/api` instead of a backend, and the
 * endpoints the backend still lacks count as available. `anonymous` browses signed out; any other
 * mode, signed in.
 */
export async function startMockApi(mode: string): Promise<void> {
  setAvailable({ dailyClips: true, seenClips: true });
  if (mode !== 'anonymous') {
    setAccessToken('example-token');
  }
  await setupWorker(...createHandlers()).start({ onUnhandledFrame: 'bypass', quiet: true });
}
