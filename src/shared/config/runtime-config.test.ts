import { afterEach, describe, expect, it } from 'vitest';

import { getRuntimeConfig, parseRuntimeConfig, resetRuntimeConfig } from './runtime-config';

afterEach(() => {
  delete window.__SIRIUS_CONFIG__;
  resetRuntimeConfig();
});

describe('parseRuntimeConfig', () => {
  it('falls back to the development defaults when nothing is set', () => {
    expect(parseRuntimeConfig(undefined)).toEqual({
      apiBaseUrl: '/api',
      instanceName: 'Cliponomicon',
    });
  });

  it('keeps the values it is given and fills the rest', () => {
    expect(parseRuntimeConfig({ instanceName: 'Clips de casa' })).toEqual({
      apiBaseUrl: '/api',
      instanceName: 'Clips de casa',
    });
  });

  it('throws on a malformed value', () => {
    expect(() => parseRuntimeConfig({ apiBaseUrl: 42 })).toThrow(/Invalid runtime config/);
  });
});

describe('getRuntimeConfig', () => {
  it('reads window.__SIRIUS_CONFIG__ once and caches it', () => {
    window.__SIRIUS_CONFIG__ = { apiBaseUrl: '/backend' };
    expect(getRuntimeConfig().apiBaseUrl).toBe('/backend');

    window.__SIRIUS_CONFIG__ = { apiBaseUrl: '/other' };
    expect(getRuntimeConfig().apiBaseUrl).toBe('/backend');
  });
});
