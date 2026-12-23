import { Link } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, ImageOff, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

import { t } from '@/shared/i18n';
import { formatDate, formatDuration } from '@/shared/lib/format';

import type { Clip } from '../clip';
import { carouselOffset, carouselStep } from './carousel-position';
import { ImageWithFallback } from './ImageWithFallback';

/**
 * `--slide` is the width of the centre clip: 74% of the row on a phone, and half of it up to
 * 800px from there on. A wider screen does not make the clips bigger, it spreads them: the outer
 * ones always touch the edges of the row.
 */
// `isolate` keeps the stacking of the slides inside: nothing here covers what lies over the stage.
const STAGE =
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

function describe(clip: Clip): string {
  const byline = { author: clip.author, date: formatDate(clip.date) };
  return clip.category
    ? t('clips.carousel.byline', { ...byline, category: clip.category.name })
    : t('clips.card.byline', byline);
}

function Arrow(props: { icon: LucideIcon; label: string; side: string; onClick: () => void }) {
  const { icon: Icon, label, side, onClick } = props;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/2 z-30 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-canvas/85 hover:bg-surface-raised md:size-12 ${side}`}
    >
      <Icon aria-hidden className="size-4.5 md:size-5.5" strokeWidth={2.4} />
    </button>
  );
}

interface ClipCarouselProps {
  /** Five at most: there is no place for a sixth. */
  clips: readonly Clip[];
  /** Id of the heading that names the carousel. */
  labelledBy: string;
}

/** One clip in the centre and the others blurred behind it, with arrows to go round them. */
export function ClipCarousel({ clips, labelledBy }: ClipCarouselProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // By id, not by position: a refetch may bring the clips in another order, or without this one.
  const selected = Math.max(
    0,
    clips.findIndex((clip) => clip.id === selectedId),
  );
  const current = clips[selected];
  if (!current) {
    return null;
  }

  const count = clips.length;
  const move = (step: number) =>
    setSelectedId(clips[carouselStep(selected, step, count)]?.id ?? null);

  return (
    <div
      role="group"
      aria-roledescription={t('clips.carousel.role')}
      aria-labelledby={labelledBy}
      className="@container"
    >
      <div className={STAGE}>
        <ul>
          {clips.map((clip, index) => {
            const offset = carouselOffset(index, selected, count);
            return (
              <li key={clip.id} className={`${SLIDE} ${PLACES[offset] ?? ''}`}>
                <ImageWithFallback
                  priority
                  src={clip.thumbnailUrl}
                  className="size-full object-cover"
                  fallback={
                    <div className="grid size-full place-items-center text-content-muted">
                      <ImageOff aria-hidden className="size-8" strokeWidth={1.8} />
                    </div>
                  }
                />
                {offset === 0 ? (
                  <Link
                    to="/clip/$clipId"
                    params={{ clipId: clip.id }}
                    aria-label={t('clips.carousel.play', { title: clip.title })}
                    className="absolute inset-0 rounded-2xl -outline-offset-2 md:bg-linear-to-b md:from-transparent md:from-35% md:to-black/88"
                  >
                    {clip.durationSeconds !== null && (
                      <span className="absolute right-2 bottom-2 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-semibold tabular-nums md:top-3 md:right-3 md:bottom-auto">
                        {formatDuration(clip.durationSeconds)}
                      </span>
                    )}
                    <span className="absolute inset-x-5.5 bottom-5 flex flex-col gap-2 max-md:hidden">
                      <span className="line-clamp-2 text-2xl leading-tight font-bold tracking-tight wrap-anywhere">
                        {clip.title}
                      </span>
                      <span className="truncate">{describe(clip)}</span>
                    </span>
                  </Link>
                ) : (
                  // A shortcut for the mouse: the arrows and the dots do the same for a keyboard.
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={t('clips.carousel.bring', { title: clip.title })}
                    onClick={() => setSelectedId(clip.id)}
                    className="absolute inset-0 cursor-pointer"
                  />
                )}
              </li>
            );
          })}
        </ul>
        {count > 1 && (
          <>
            <Arrow
              icon={ChevronLeft}
              label={t('clips.carousel.previous')}
              side="left-1.5 md:left-2"
              onClick={() => move(-1)}
            />
            <Arrow
              icon={ChevronRight}
              label={t('clips.carousel.next')}
              side="right-1.5 md:right-2"
              onClick={() => move(1)}
            />
          </>
        )}
      </div>

      <div aria-hidden className="px-11 pt-2.5 text-center md:hidden">
        <p className="line-clamp-2 text-base font-semibold wrap-anywhere">{current.title}</p>
        <p className="mt-0.5 truncate text-meta text-content-muted">{describe(current)}</p>
      </div>

      {count > 1 && (
        <div className="mt-1.5 flex justify-center md:mt-2">
          {clips.map((clip, index) => (
            <button
              key={clip.id}
              type="button"
              aria-label={t('clips.carousel.position', { position: index + 1, count })}
              aria-current={index === selected}
              onClick={() => setSelectedId(clip.id)}
              className="group/dot grid size-6 cursor-pointer place-items-center"
            >
              <span className="h-2 w-2 rounded-full bg-content-muted/40 transition-[width] group-aria-[current=true]/dot:w-5 group-aria-[current=true]/dot:bg-accent-icon motion-reduce:transition-none" />
            </button>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">
        {t('clips.carousel.current', { position: selected + 1, count, title: current.title })}
      </p>
    </div>
  );
}

/** The outline of the carousel. `still` when it stands for something missing, not loading. */
export function ClipCarouselSkeleton({ still = false }) {
  return (
    <div aria-hidden className="@container">
      <div className={`${STAGE} ${still ? '' : 'animate-pulse motion-reduce:animate-none'}`}>
        {[-1, 0, 1].map((offset) => (
          <div
            key={offset}
            className={`${SLIDE} ${PLACES[offset] ?? ''} ${offset === 0 ? '' : 'opacity-60'}`}
          />
        ))}
      </div>
    </div>
  );
}
