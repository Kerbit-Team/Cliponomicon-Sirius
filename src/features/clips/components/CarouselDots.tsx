import { t } from '@/shared/i18n';

import type { Clip } from '../clip';

interface CarouselDotsProps {
  clips: readonly Clip[];
  selected: number;
  onSelect: (clip: Clip) => void;
}

/** One dot per clip, the long one for the clip in the centre. */
export function CarouselDots({ clips, selected, onSelect }: CarouselDotsProps) {
  return (
    <div className="mt-1.5 flex justify-center md:mt-2">
      {clips.map((clip, index) => (
        <button
          key={clip.id}
          type="button"
          aria-label={t('clips.carousel.position', { position: index + 1, count: clips.length })}
          aria-current={index === selected}
          onClick={() => onSelect(clip)}
          className="group/dot grid size-6 cursor-pointer place-items-center"
        >
          <span className="h-2 w-2 rounded-full bg-content-muted/40 transition-[width] group-aria-[current=true]/dot:w-5 group-aria-[current=true]/dot:bg-accent-icon motion-reduce:transition-none" />
        </button>
      ))}
    </div>
  );
}
