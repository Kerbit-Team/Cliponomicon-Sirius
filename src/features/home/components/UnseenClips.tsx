import { CircleCheck } from 'lucide-react';
import { useState } from 'react';

import { MarkSeenButton, useMarkSeen, useUnseenClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import { CLIPS_PER_SECTION } from '../section-size';
import type { HomeSectionProps } from '../sections';
import { ClipsState } from './ClipsState';
import { HomeSection } from './HomeSection';
import { SectionGrid } from './SectionGrid';
import { SectionGridSkeleton } from './SectionGridSkeleton';
import { SectionNotice } from './SectionNotice';

/** Recomendados for somebody signed in. */
export function UnseenClips({ id, title }: HomeSectionProps) {
  const [isFolded, setIsFolded] = useState(false);
  const unseen = useUnseenClips(CLIPS_PER_SECTION);
  const { markSeen, isPending, isError } = useMarkSeen();
  const clips = unseen.data?.clips ?? [];
  const hasClips = clips.length > 0;

  return (
    <HomeSection
      id={id}
      title={title}
      fold={hasClips ? { isFolded, onChange: setIsFolded } : undefined}
      actions={
        hasClips && (
          <MarkSeenButton
            onConfirm={() => markSeen(clips.map((clip) => clip.id))}
            isPending={isPending}
            // Folded, a phone shows one clip: it would mark others that nobody can see.
            className={isFolded ? 'max-md:hidden' : undefined}
          />
        )
      }
    >
      {isError && (
        <p role="alert" className="mb-4 text-danger max-md:mx-4">
          {t('clips.markSeen.error')}
        </p>
      )}
      <ClipsState
        query={unseen}
        loading={<SectionGridSkeleton />}
        empty={
          <SectionNotice>
            <CircleCheck aria-hidden className="size-7 flex-none text-accent-icon" />
            <div role="status" className="min-w-48 flex-1">
              <p className="text-card font-semibold">{t('home.recommended.allSeen.title')}</p>
              <p className="text-content-muted">{t('home.recommended.allSeen.body')}</p>
            </div>
          </SectionNotice>
        }
      >
        {(shown) => <SectionGrid clips={shown} isFolded={isFolded} />}
      </ClipsState>
    </HomeSection>
  );
}
