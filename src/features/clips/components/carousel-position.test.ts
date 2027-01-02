import { describe, expect, it } from 'vitest';

import { carouselOffset, carouselStep } from './carousel-position';

const offsets = (count: number, selected: number) =>
  Array.from({ length: count }, (_, index) => carouselOffset(index, selected, count));

describe('carouselOffset', () => {
  it('spreads five clips on both sides of the selected one, going round', () => {
    expect(offsets(5, 0)).toEqual([0, 1, 2, -2, -1]);
    expect(offsets(5, 2)).toEqual([-2, -1, 0, 1, 2]);
    expect(offsets(5, 4)).toEqual([1, 2, -2, -1, 0]);
  });

  it.each([1, 2, 3, 4, 5])('gives each of %i clips its own place, one in the centre', (count) => {
    for (let selected = 0; selected < count; selected += 1) {
      const places = offsets(count, selected);
      expect(new Set(places).size).toBe(count);
      expect(places[selected]).toBe(0);
      expect(places.every((place) => Math.abs(place) <= 2)).toBe(true);
    }
  });
});

describe('carouselStep', () => {
  it('goes round at both ends', () => {
    expect(carouselStep(4, 1, 5)).toBe(0);
    expect(carouselStep(0, -1, 5)).toBe(4);
    expect(carouselStep(0, 1, 1)).toBe(0);
  });
});
