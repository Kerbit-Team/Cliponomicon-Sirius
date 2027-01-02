import { cn } from '@/shared/lib/cn';

/** The outline of a card that is loading. */
export function ClipCardSkeleton({ edgeToEdge = false }) {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-2.5 motion-reduce:animate-none">
      <div
        className={cn('aspect-video rounded-card bg-surface', edgeToEdge && 'max-md:rounded-none')}
      />
      <div className={cn('flex gap-3', edgeToEdge && 'max-md:px-3')}>
        <div className="size-9 flex-none rounded-lg bg-surface" />
        <div className="flex flex-1 flex-col gap-2 py-1">
          <div className="h-3.5 w-4/5 rounded bg-surface" />
          <div className="h-3 w-1/2 rounded bg-surface" />
        </div>
      </div>
    </div>
  );
}
