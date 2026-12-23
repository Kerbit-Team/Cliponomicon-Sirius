import { describe, expect, it } from 'vitest';

import { es } from './es';
import { interpolate, t } from './index';

describe('t', () => {
  it('returns the text of a key without placeholders', () => {
    expect(t('home.recent.title')).toBe(es['home.recent.title']);
  });

  it('fills the placeholders of a key', () => {
    expect(t('clips.card.byline', { author: 'ada', date: '2 dic 2026' })).toBe('@ada · 2 dic 2026');
  });

  it('rejects missing or unknown params at compile time', () => {
    // @ts-expect-error 'clips.menu.open' needs its `title` param
    t('clips.menu.open');
    // @ts-expect-error 'home.recent.title' takes no params
    t('home.recent.title', { title: 'x' });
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
