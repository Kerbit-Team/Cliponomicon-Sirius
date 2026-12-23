import { ClipCarousel, ClipCarouselSkeleton, useDailyClips } from '@/features/clips';
import { isAvailable } from '@/shared/api/proposed';
import { t } from '@/shared/i18n';

import { HomeSection } from './HomeSection';
import { ClipsState, ComingSoon, SectionNotice } from './SectionStates';

const HEADING_ID = 'home-daily';

/** Five clips picked by the backend, the same for everybody until the day changes (RNF-07). */
export function DailySection() {
  return (
    <HomeSection id={HEADING_ID} title={t('home.daily.title')} heading="h1">
      {isAvailable('dailyClips') ? (
        <DailyClips />
      ) : (
        <ComingSoon outline={<ClipCarouselSkeleton still />} />
      )}
    </HomeSection>
  );
}

function DailyClips() {
  return (
    <ClipsState
      query={useDailyClips()}
      loading={<ClipCarouselSkeleton />}
      empty={<SectionNotice>{t('home.daily.empty')}</SectionNotice>}
    >
      {(clips) => <ClipCarousel clips={clips} labelledBy={HEADING_ID} />}
    </ClipsState>
  );
}
