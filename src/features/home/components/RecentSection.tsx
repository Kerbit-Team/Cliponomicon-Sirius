import { useState } from 'react';

import { useRecentClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import { CLIPS_PER_SECTION } from '../section-size';
import type { HomeSectionProps } from '../sections';
import { ClipsState } from './ClipsState';
import { HomeSection } from './HomeSection';
import { SectionGrid } from './SectionGrid';
import { SectionGridSkeleton } from './SectionGridSkeleton';
import { SectionNotice } from './SectionNotice';

/** The last uploads. */
export function RecentSection({ id, title }: HomeSectionProps) {
  const [isFolded, setIsFolded] = useState(false);
  const recent = useRecentClips(CLIPS_PER_SECTION);
  const hasClips = recent.data !== undefined && recent.data.clips.length > 0;

  return (
    <HomeSection
      id={id}
      title={title}
      fold={hasClips ? { isFolded, onChange: setIsFolded } : undefined}
    >
      <ClipsState
        query={recent}
        loading={<SectionGridSkeleton />}
        empty={<SectionNotice>{t('home.recent.empty')}</SectionNotice>}
      >
        {(clips) => <SectionGrid clips={clips} isFolded={isFolded} />}
      </ClipsState>
    </HomeSection>
  );
}
