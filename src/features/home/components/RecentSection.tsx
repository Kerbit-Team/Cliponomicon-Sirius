import { useRecentClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import { HomeSection } from './HomeSection';
import { SectionGrid, SectionGridSkeleton } from './SectionGrid';
import { ClipsState, SectionNotice } from './SectionStates';

/** The last uploads. */
export function RecentSection() {
  return (
    <HomeSection id="home-recent" title={t('home.recent.title')} foldable>
      <ClipsState
        query={useRecentClips()}
        loading={<SectionGridSkeleton />}
        empty={<SectionNotice>{t('home.recent.empty')}</SectionNotice>}
      >
        {(clips) => <SectionGrid clips={clips} />}
      </ClipsState>
    </HomeSection>
  );
}
