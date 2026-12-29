import { ClipCardSkeleton } from '@/features/clips';

import { CLIPS_PER_SECTION } from '../section-size';
import { GRID } from './section-layout';

const slots = Array.from({ length: CLIPS_PER_SECTION }, (_, index) => index);

export function SectionGridSkeleton() {
  return (
    <div className="@container">
      <div className={GRID}>
        {slots.map((slot) => (
          <ClipCardSkeleton key={slot} edgeToEdge />
        ))}
      </div>
    </div>
  );
}
