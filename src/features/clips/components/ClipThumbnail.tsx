import { ImageOff } from 'lucide-react';
import type { ReactNode } from 'react';

import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { formatDuration } from '@/shared/lib/format';

import type { Clip } from '../clip';
import { ImageWithFallback } from './ImageWithFallback';

interface ClipThumbnailProps {
  clip: Clip;
  /** Its size and its corners. */
  className: string;
  /** For a picture seen without scrolling. */
  priority?: boolean;
  showDuration?: boolean;
  /** Over the picture and under the duration. */
  children?: ReactNode;
}

/** The picture of a clip, the same everywhere, with how long it lasts at the bottom right. */
export function ClipThumbnail(props: ClipThumbnailProps) {
  const { clip, className, priority = false, showDuration = true, children } = props;
  return (
    <div className={cn('relative overflow-hidden bg-surface-raised', className)}>
      <ImageWithFallback
        src={clip.thumbnailUrl}
        priority={priority}
        className="size-full object-cover"
        fallback={
          <div className="flex size-full flex-col items-center justify-center gap-1.5 text-xs text-content-muted">
            <ImageOff aria-hidden className="size-6" strokeWidth={1.8} />
            {t('clips.noThumbnail')}
          </div>
        }
      />
      {children}
      {showDuration && clip.durationSeconds !== null && (
        <span className="absolute right-2 bottom-2 rounded-md bg-scrim px-1.5 py-0.5 text-xs font-semibold tabular-nums">
          {formatDuration(clip.durationSeconds)}
        </span>
      )}
    </div>
  );
}
