import { useRef } from 'react';

import { cn } from '@/shared/lib/cn';

import type { Clip } from '../clip';
import { clipByline } from '../clip-byline';
import { ClipLink } from './ClipLink';
import { ClipMarks } from './ClipMarks';
import { ClipMenu } from './ClipMenu';
import { ClipThumbnail } from './ClipThumbnail';
import { ImageWithFallback } from './ImageWithFallback';

interface ClipCardProps {
  clip: Clip;
  /** On a phone, one card per row with the thumbnail from edge to edge. */
  edgeToEdge?: boolean;
}

/** The card of a clip, the same in every list. The whole card opens the clip; ⋮ sits on top. */
export function ClipCard({ clip, edgeToEdge = false }: ClipCardProps) {
  const texts = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const category = useRef<HTMLParagraphElement>(null);

  return (
    <article className="group relative flex min-w-0 flex-col gap-2.5">
      <ClipThumbnail
        clip={clip}
        className={cn(
          'aspect-video rounded-card transition-[border-radius] duration-200 group-hover:rounded-md motion-reduce:transition-none',
          edgeToEdge && 'max-md:rounded-none max-md:group-hover:rounded-none',
        )}
      >
        <ClipMarks clip={clip} />
      </ClipThumbnail>

      <div className={cn('flex items-start gap-3', edgeToEdge && 'max-md:pr-1 max-md:pl-3')}>
        {clip.category && (
          <ImageWithFallback
            src={clip.category.coverUrl}
            className="size-9 flex-none rounded-lg object-cover"
            fallback={
              <span
                aria-hidden
                className="grid size-9 flex-none place-items-center rounded-lg bg-surface-raised font-bold text-content-muted"
              >
                {clip.category.name.charAt(0)}
              </span>
            }
          />
        )}
        <div ref={texts} className="min-w-0 flex-1 text-meta text-content-muted">
          <h3
            ref={title}
            className="line-clamp-2 text-card font-semibold wrap-anywhere text-content"
          >
            <ClipLink
              clip={clip}
              texts={[title, category]}
              anchor={texts}
              className="after:absolute after:inset-0 after:rounded-card"
            >
              {clip.title}
            </ClipLink>
          </h3>
          <p className="mt-1 wrap-anywhere">{clipByline(clip)}</p>
          {clip.category && (
            <p ref={category} className="truncate">
              {clip.category.name}
            </p>
          )}
        </div>
        <ClipMenu clip={clip} />
      </div>
    </article>
  );
}
