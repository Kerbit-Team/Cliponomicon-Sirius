import { describe, expect, it } from 'vitest';

import { formatCount, formatDate, formatDuration, parseApiDate } from './format';

describe('parseApiDate', () => {
  it('reads a date without a time zone as UTC', () => {
    expect(parseApiDate('2026-12-02T10:00:00')).toBe(Date.UTC(2026, 11, 2, 10));
    expect(parseApiDate('2026-12-02T10:00:00.123456')).toBe(Date.UTC(2026, 11, 2, 10, 0, 0, 123));
  });

  it('keeps the time zone a date does carry', () => {
    expect(parseApiDate('2026-12-02T10:00:00Z')).toBe(Date.UTC(2026, 11, 2, 10));
    expect(parseApiDate('2026-12-02T10:00:00+02:00')).toBe(Date.UTC(2026, 11, 2, 8));
  });
});

describe('formatDate', () => {
  it('shows day, short month and year in Spanish', () => {
    expect(formatDate(new Date(2026, 11, 2, 12).getTime())).toBe('2 dic 2026');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [4.4, '0:04'],
    [59.6, '1:00'],
    [77, '1:17'],
    [3723, '1:02:03'],
  ])('shows %s seconds as %s', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });
});

describe('formatCount', () => {
  it('groups thousands from the first one', () => {
    expect(formatCount(8)).toBe('8');
    expect(formatCount(1210)).toBe('1.210');
  });
});
