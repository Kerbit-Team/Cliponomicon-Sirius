import { setupWorker } from 'msw/browser';

import { setAccessToken } from '@/features/auth';

import { createHandlers } from './handlers';

/**
 * The example data of `./run dev`: a service worker answers `/api` instead of a backend.
 * `anonymous` browses signed out; any other mode, signed in.
 */
export async function startMockApi(mode: string): Promise<void> {
  if (mode !== 'anonymous') {
    setAccessToken('example-token');
  }
  await setupWorker(...createHandlers()).start({ onUnhandledFrame: 'bypass', quiet: true });
}
