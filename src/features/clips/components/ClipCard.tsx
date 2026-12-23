import { Link } from '@tanstack/react-router';
import { ImageOff } from 'lucide-react';

import { t } from '@/shared/i18n';
import { formatDate, formatDuration } from '@/shared/lib/format';

import type { Clip } from '../clip';
import { ClipMarks } from './ClipMarks';
import { ClipMenu } from './ClipMenu';
import { ImageWithFallback } from './ImageWithFallback';

interface ClipCardProps {
  clip: Clip;
  /** On a phone, one card per row with the thumbnail from edge to edge. */
  edgeToEdge?: boolean;
}

/** The card of a clip, the same in every list. The whole card opens the clip; ⋮ sits on top. */
export function ClipCard({ clip, edgeToEdge = false }: ClipCardProps) {
  return (
    <article className="group relative flex min-w-0 flex-col gap-2.5">
      <div
        className={`relative aspect-video overflow-hidden rounded-card bg-surface-raised transition-[border-radius] duration-200 group-hover:rounded-md motion-reduce:transition-none ${edgeToEdge ? 'max-md:rounded-none' : ''}`}
      >
        <ImageWithFallback
          src={clip.thumbnailUrl}
          className="size-full object-cover"
          fallback={
            <div className="flex size-full flex-col items-center justify-center gap-1.5 text-xs text-content-muted">
              <ImageOff aria-hidden className="size-6" strokeWidth={1.8} />
              {t('clips.card.noThumbnail')}
            </div>
          }
        />
        <ClipMarks clip={clip} />
        {clip.durationSeconds !== null && (
          <span className="absolute right-2 bottom-2 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-semibold tabular-nums">
            {formatDuration(clip.durationSeconds)}
          </span>
        )}
      </div>

      <div className={`flex items-start gap-3 ${edgeToEdge ? 'max-md:pr-1 max-md:pl-3' : ''}`}>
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
        <div className="min-w-0 flex-1 text-meta text-content-muted">
          <h3 className="line-clamp-2 text-card font-semibold wrap-anywhere text-content">
            <Link
              to="/clip/$clipId"
              params={{ clipId: clip.id }}
              className="after:absolute after:inset-0 after:rounded-card"
            >
              {clip.title}
            </Link>
          </h3>
          <p className="mt-1 truncate">
            {t('clips.card.byline', { author: clip.author, date: formatDate(clip.date) })}
          </p>
          {clip.category && <p className="truncate">{clip.category.name}</p>}
        </div>
        <ClipMenu clip={clip} />
      </div>
    </article>
  );
}

/** The outline of a card. `still` when it stands for something missing, not for something loading. */
export function ClipCardSkeleton({ edgeToEdge = false, still = false }) {
  return (
    <div
      aria-hidden
      className={`flex flex-col gap-2.5 ${still ? '' : 'animate-pulse motion-reduce:animate-none'}`}
    >
      <div
        className={`aspect-video rounded-card bg-surface ${edgeToEdge ? 'max-md:rounded-none' : ''}`}
      />
      <div className={`flex gap-3 ${edgeToEdge ? 'max-md:px-3' : ''}`}>
        <div className="size-9 flex-none rounded-lg bg-surface" />
        <div className="flex flex-1 flex-col gap-2 py-1">
          <div className="h-3.5 w-4/5 rounded bg-surface" />
          <div className="h-3 w-1/2 rounded bg-surface" />
        </div>
      </div>
    </div>
  );
}
