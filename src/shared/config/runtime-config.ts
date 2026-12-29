import { z } from 'zod';

/**
 * Configuration of the running instance, read from `window.__SIRIUS_CONFIG__`, which `/config.js`
 * sets before the app loads. One built image serves any instance: the container writes the file
 * from its environment at start. A missing value falls back to its development default.
 */
const runtimeConfigSchema = z.object({
  /** Prefix of every API request. Same origin as the app, so no CORS and no absolute URL. */
  apiBaseUrl: z.string().min(1).default('/api'),
  /** Name of the instance, shown in the UI. */
  instanceName: z.string().min(1).default('Cliponomicon'),
  /** The colour the whole palette comes from, as `#rrggbb`. */
  accentColor: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .default('#8b5cf6'),
});

export type RuntimeConfig = z.infer<typeof runtimeConfigSchema>;

declare global {
  interface Window {
    __SIRIUS_CONFIG__?: unknown;
  }
}

/** Validates a raw config object. Throws on a malformed one, so a bad deploy fails loudly. */
export function parseRuntimeConfig(raw: unknown): RuntimeConfig {
  const result = runtimeConfigSchema.safeParse(raw ?? {});
  if (!result.success) {
    throw new Error(`Invalid runtime config in /config.js: ${z.prettifyError(result.error)}`);
  }
  return result.data;
}

let cached: RuntimeConfig | undefined;

export function getRuntimeConfig(): RuntimeConfig {
  cached ??= parseRuntimeConfig(window.__SIRIUS_CONFIG__);
  return cached;
}

/** Test seam: forget the cached config so the next read parses `window.__SIRIUS_CONFIG__` again. */
export function resetRuntimeConfig(): void {
  cached = undefined;
}
