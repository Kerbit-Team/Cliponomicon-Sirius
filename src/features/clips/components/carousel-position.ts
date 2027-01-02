/**
 * Where each clip of a carousel sits around the selected one: 0 in the centre, -1 and 1 next to
 * it, -2 and 2 behind. It goes round, so the last clip is the one before the first.
 */
export function carouselOffset(index: number, selected: number, count: number): number {
  const half = Math.floor(count / 2);
  return ((((index - selected + half) % count) + count) % count) - half;
}

/** The index `step` places away, going round. */
export function carouselStep(selected: number, step: number, count: number): number {
  return (((selected + step) % count) + count) % count;
}
