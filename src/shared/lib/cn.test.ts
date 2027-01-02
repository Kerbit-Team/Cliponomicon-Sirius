import { describe, expect, it } from 'vitest';

import { cn } from './cn';

describe('cn', () => {
  it('keeps the last of two classes that set the same thing', () => {
    expect(cn('h-9 px-4', 'h-10', false)).toBe('px-4 h-10');
  });

  it('knows the tokens of the app', () => {
    // Without them, the size and the colour of a text pass for the same thing.
    expect(cn('text-card', 'text-content-muted')).toBe('text-card text-content-muted');
    expect(cn('text-sm', 'text-card')).toBe('text-card');
    expect(cn('h-9', 'h-topbar')).toBe('h-topbar');
    expect(cn('rounded-full', 'rounded-card')).toBe('rounded-card');
  });
});
