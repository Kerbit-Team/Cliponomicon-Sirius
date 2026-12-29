import { useRef } from 'react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';
import { clipBylineWithCategory } from '../clip-byline';
import { slideClass } from './carousel-layout';
import { ClipLink } from './ClipLink';
import { ClipThumbnail } from './ClipThumbnail';

interface CarouselSlideProps {
  clip: Clip;
  /** Places away from the centre: 0 is the clip that opens. */
  offset: number;
  onBring: () => void;
}

/** One clip of the carousel. The one in the centre opens; any other comes to the centre. */
export function CarouselSlide({ clip, offset, onBring }: CarouselSlideProps) {
  const texts = useRef<HTMLSpanElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const isCentre = offset === 0;

  return (
    <li className={slideClass(offset)}>
      <ClipThumbnail clip={clip} priority showDuration={isCentre} className="size-full">
        {isCentre && (
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-scrim max-md:hidden" />
        )}
      </ClipThumbnail>
      {isCentre ? (
        <ClipLink
          clip={clip}
          texts={[title]}
          anchor={texts}
          aria-label={t('clips.carousel.play', { title: clip.title })}
          className="absolute inset-0 rounded-2xl -outline-offset-2"
        >
          <span
            ref={texts}
            className="absolute inset-x-5.5 bottom-5 flex flex-col gap-2 max-md:hidden"
          >
            <span
              ref={title}
              className="line-clamp-2 text-2xl leading-tight font-bold tracking-tight wrap-anywhere"
            >
              {clip.title}
            </span>
            {/* The padding leaves the corner to the duration. */}
            <span className="pr-14 wrap-anywhere">{clipBylineWithCategory(clip)}</span>
          </span>
        </ClipLink>
      ) : (
        // A shortcut for the mouse: the arrows and the dots do the same for a keyboard.
        <button
          type="button"
          tabIndex={-1}
          aria-label={t('clips.carousel.bring', { title: clip.title })}
          onClick={onBring}
          className="absolute inset-0 cursor-pointer"
        />
      )}
    </li>
  );
}
