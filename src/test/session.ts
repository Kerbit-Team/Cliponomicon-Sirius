/**
 * Signing in and out for the tests and the example data. `auth` does not offer it to the rest of
 * the app, because only its own code changes the token.
 */
export { endSession, renewSession, startSession } from '@/features/auth/session';
