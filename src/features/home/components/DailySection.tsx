import { ClipCarousel, ClipCarouselSkeleton, useDailyClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import { HomeSection } from './HomeSection';
import { ClipsState, SectionNotice } from './SectionStates';

const HEADING_ID = 'home-daily';

/** The clips the backend picks each day, the same for everybody (RNF-07). */
export function DailySection() {
  return (
    <HomeSection id={HEADING_ID} title={t('home.daily.title')} heading="h1">
      <ClipsState
        query={useDailyClips()}
        loading={<ClipCarouselSkeleton />}
        empty={<SectionNotice>{t('home.daily.empty')}</SectionNotice>}
      >
        {(clips) => <ClipCarousel clips={clips} labelledBy={HEADING_ID} />}
      </ClipsState>
    </HomeSection>
  );
}
