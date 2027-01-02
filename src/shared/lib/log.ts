import { ApiError } from '@/shared/api/http';

/**
 * Leaves an error in the browser's console, the only log there is. What the person reads is a
 * text of the dictionary; the backend's own words, in English, only end up here.
 */
export function logError(where: string, error: unknown): void {
  if (error instanceof ApiError) {
    const { status, message, detail, requestId, cause } = error;
    console.error(`[sirius] ${where}: ${message}`, { status, detail, requestId, cause });
    return;
  }
  console.error(`[sirius] ${where}`, error);
}
