import { cn } from '@/shared/lib/cn';

import { slideClass, STAGE } from './carousel-layout';

/** The outline of the carousel while it loads. */
export function ClipCarouselSkeleton() {
  return (
    <div aria-hidden className="@container">
      <div className={cn(STAGE, 'animate-pulse motion-reduce:animate-none')}>
        {[-1, 0, 1].map((offset) => (
          <div key={offset} className={cn(slideClass(offset), offset !== 0 && 'opacity-60')} />
        ))}
      </div>
    </div>
  );
}
