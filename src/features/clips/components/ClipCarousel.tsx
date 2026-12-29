import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';
import { clipBylineWithCategory } from '../clip-byline';
import { STAGE } from './carousel-layout';
import { carouselOffset, carouselStep } from './carousel-position';
import { CarouselArrow } from './CarouselArrow';
import { CarouselDots } from './CarouselDots';
import { CarouselSlide } from './CarouselSlide';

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
  const select = (clip: Clip | undefined) => setSelectedId(clip?.id ?? null);
  const move = (step: number) => select(clips[carouselStep(selected, step, count)]);

  return (
    <div
      role="group"
      aria-roledescription={t('clips.carousel.role')}
      aria-labelledby={labelledBy}
      className="@container"
    >
      <div className={STAGE}>
        <ul>
          {clips.map((clip, index) => (
            <CarouselSlide
              key={clip.id}
              clip={clip}
              offset={carouselOffset(index, selected, count)}
              onBring={() => select(clip)}
            />
          ))}
        </ul>
        {count > 1 && (
          <>
            <CarouselArrow
              icon={ChevronLeft}
              label={t('clips.carousel.previous')}
              className="left-1.5 md:left-2"
              onClick={() => move(-1)}
            />
            <CarouselArrow
              icon={ChevronRight}
              label={t('clips.carousel.next')}
              className="right-1.5 md:right-2"
              onClick={() => move(1)}
            />
          </>
        )}
      </div>

      <div aria-hidden className="px-11 pt-2.5 text-center md:hidden">
        <p className="line-clamp-2 text-base font-semibold wrap-anywhere">{current.title}</p>
        <p className="mt-0.5 text-meta wrap-anywhere text-content-muted">
          {clipBylineWithCategory(current)}
        </p>
      </div>

      {count > 1 && <CarouselDots clips={clips} selected={selected} onSelect={select} />}
      <p role="status" className="sr-only">
        {t('clips.carousel.current', { position: selected + 1, count, title: current.title })}
      </p>
    </div>
  );
}
