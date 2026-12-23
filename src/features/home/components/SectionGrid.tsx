import { CLIPS_PER_SECTION, ClipCard, ClipCardSkeleton, type Clip } from '@/features/clips';

/**
 * Eight clips on every screen: only the columns change, and as 1, 2, 4 and 8 divide 8, no row is
 * left half full. It measures its own width, so the sidebar counts.
 */
const GRID =
  'grid grid-cols-1 gap-x-4 gap-y-5 md:gap-y-8 @clips-2:grid-cols-2 @clips-4:grid-cols-4 @clips-8:grid-cols-8';

const HIDDEN_WHEN_FOLDED = 'max-md:group-data-folded/section:not-first:hidden';

export function SectionGrid({ clips }: { clips: readonly Clip[] }) {
  return (
    <div className="@container">
      <ul className={GRID}>
        {clips.map((clip) => (
          <li key={clip.id} className={`min-w-0 ${HIDDEN_WHEN_FOLDED}`}>
            <ClipCard clip={clip} edgeToEdge />
          </li>
        ))}
      </ul>
    </div>
  );
}

const slots = Array.from({ length: CLIPS_PER_SECTION }, (_, index) => index);

export function SectionGridSkeleton() {
  return (
    <div className="@container">
      <div className={GRID}>
        {slots.map((slot) => (
          <div key={slot} className={HIDDEN_WHEN_FOLDED}>
            <ClipCardSkeleton edgeToEdge />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One row of outlines, whatever fits in it, for a section with nothing to load yet. */
export function SectionGridPlaceholder() {
  return (
    <div className="@container">
      <div className={GRID}>
        {slots.map((slot) => (
          <div
            key={slot}
            className={
              slot === 0
                ? ''
                : slot === 1
                  ? 'hidden @clips-2:block'
                  : slot < 4
                    ? 'hidden @clips-4:block'
                    : 'hidden @clips-8:block'
            }
          >
            <ClipCardSkeleton edgeToEdge still />
          </div>
        ))}
      </div>
    </div>
  );
}
