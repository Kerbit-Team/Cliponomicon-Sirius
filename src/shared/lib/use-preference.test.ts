import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { resetPreferenceMemory, usePreference } from './use-preference';

const numberSchema = z.number();

afterEach(() => {
  window.localStorage.clear();
  resetPreferenceMemory();
});

describe('usePreference', () => {
  it('returns the fallback when nothing is stored', () => {
    const { result } = renderHook(() => usePreference('columns', 4, numberSchema));
    expect(result.current[0]).toBe(4);
  });

  it('reads a stored value', () => {
    window.localStorage.setItem('sirius:columns', '6');
    const { result } = renderHook(() => usePreference('columns', 4, numberSchema));
    expect(result.current[0]).toBe(6);
  });

  it('writes to localStorage and updates every reader of the key', () => {
    const first = renderHook(() => usePreference('columns', 4, numberSchema));
    const second = renderHook(() => usePreference('columns', 4, numberSchema));

    act(() => first.result.current[1](8));

    expect(first.result.current[0]).toBe(8);
    expect(second.result.current[0]).toBe(8);
    expect(window.localStorage.getItem('sirius:columns')).toBe('8');
  });

  it('uses the fallback when the stored value does not pass the schema or cannot be parsed', () => {
    window.localStorage.setItem('sirius:columns', '"many"');
    const invalid = renderHook(() => usePreference('columns', 4, numberSchema));
    expect(invalid.result.current[0]).toBe(4);

    window.localStorage.setItem('sirius:volume', '{broken');
    const broken = renderHook(() => usePreference('volume', 1, numberSchema));
    expect(broken.result.current[0]).toBe(1);
  });

  it('keeps working in memory when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    const { result } = renderHook(() => usePreference('columns', 4, numberSchema));
    expect(result.current[0]).toBe(4);

    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
  });
});
