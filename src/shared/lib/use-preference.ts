import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * A per-browser preference (card size, volume…) kept in localStorage and shared by every
 * component and tab that reads the same key. Storage that is missing or throws (private mode,
 * blocked site data) degrades to memory: the preference works for the page's lifetime.
 */

const STORAGE_PREFIX = 'sirius:';

const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeRaw(key: string, raw: string): void {
  memory.set(key, raw);
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, raw);
  } catch {
    // Memory already holds the value.
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Reads and writes one preference. `decode` validates what storage holds, since anything may be
 * there (an older shape, a hand edit): it returns the value, or `undefined` to use `fallback`.
 * Pass a stable `decode` (module-level) so an object value keeps its identity between renders.
 */
export function usePreference<T>(
  key: string,
  fallback: T,
  decode: (stored: unknown) => T | undefined,
): readonly [value: T, setValue: (next: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );

  const value = useMemo(() => {
    if (raw === null) {
      return fallback;
    }
    return decode(parseJson(raw)) ?? fallback;
  }, [raw, fallback, decode]);

  const setValue = useCallback((next: T) => writeRaw(key, JSON.stringify(next)), [key]);

  return [value, setValue] as const;
}

/** Test seam: forget every preference held in memory. */
export function resetPreferenceMemory(): void {
  memory.clear();
}
