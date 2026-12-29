import { ClipCard, type Clip } from '@/features/clips';
import { cn } from '@/shared/lib/cn';

import { GRID } from './section-layout';

interface SectionGridProps {
  clips: readonly Clip[];
  /** On a phone, only the first clip. */
  isFolded: boolean;
}

/** The clips of a section. How many columns they take depends on the width of the section. */
export function SectionGrid({ clips, isFolded }: SectionGridProps) {
  return (
    <div className="@container">
      <ul className={GRID}>
        {clips.map((clip) => (
          <li key={clip.id} className={cn('min-w-0', isFolded && 'max-md:not-first:hidden')}>
            <ClipCard clip={clip} edgeToEdge />
          </li>
        ))}
      </ul>
    </div>
  );
}
