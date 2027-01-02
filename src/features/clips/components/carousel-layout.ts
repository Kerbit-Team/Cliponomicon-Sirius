/**
 * Where the clips of the carousel stand. `--slide` is the width of the centre one: 74% of the row
 * on a phone, and half of it up to 800px from there on. A wider screen does not make the clips
 * bigger, it spreads them: the outer ones always touch the edges of the row.
 */

// `isolate` keeps the stacking of the slides inside: nothing here covers what lies over the stage.
export const STAGE =
  'relative isolate h-[calc(var(--slide)*0.61)] overflow-hidden [--slide:74cqw] md:h-[calc(var(--slide)*0.625)] md:[--slide:min(50cqw,50rem)]';

const SLIDE =
  'absolute top-1/2 aspect-video w-(--slide) -translate-1/2 overflow-hidden rounded-2xl bg-surface transition-[left,scale,filter,opacity,visibility] duration-450 motion-reduce:transition-none';

/** By offset from the centre. A phone has no room for the two at the back. */
const PLACES: Readonly<Record<number, string>> = {
  [-2]: 'z-0 left-1/2 scale-60 blur-[6px] max-md:invisible max-md:opacity-0 md:left-[calc(var(--slide)*0.28)] md:scale-56',
  [-1]: 'z-10 left-[8%] scale-80 blur-[3px] md:left-[calc(25cqw+var(--slide)*0.03)] md:scale-76',
  0: 'z-20 left-1/2 md:shadow-2xl',
  1: 'z-10 left-[92%] scale-80 blur-[3px] md:left-[calc(75cqw-var(--slide)*0.03)] md:scale-76',
  2: 'z-0 left-1/2 scale-60 blur-[6px] max-md:invisible max-md:opacity-0 md:left-[calc(100cqw-var(--slide)*0.28)] md:scale-56',
};

/** The classes of the clip `offset` places away from the centre. */
export function slideClass(offset: number): string {
  return `${SLIDE} ${PLACES[offset] ?? ''}`;
}
