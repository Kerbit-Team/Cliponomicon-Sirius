import { describe, expect, it } from 'vitest';

import { es } from './es';
import { interpolate, t } from './index';

describe('t', () => {
  it('returns the text of a key without placeholders', () => {
    expect(t('home.empty')).toBe(es['home.empty']);
  });

  it('fills the placeholders of a key', () => {
    expect(t('home.title', { instance: 'Cliponomicon' })).toBe('Clips de Cliponomicon');
  });

  it('rejects missing or unknown params at compile time', () => {
    // @ts-expect-error 'home.title' needs its `instance` param
    t('home.title');
    // @ts-expect-error 'home.empty' takes no params
    t('home.empty', { instance: 'x' });
    // @ts-expect-error unknown key
    t('home.missing');
  });
});

describe('interpolate', () => {
  it('replaces every occurrence and accepts numbers', () => {
    expect(interpolate('{n} de {total}, {n}', { n: 2, total: 5 })).toBe('2 de 5, 2');
  });

  it('leaves a placeholder with no value as written', () => {
    expect(interpolate('Hola {name}', {})).toBe('Hola {name}');
  });
});
