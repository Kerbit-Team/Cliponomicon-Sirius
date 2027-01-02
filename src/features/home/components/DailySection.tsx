import { ClipCarousel, ClipCarouselSkeleton, useDailyClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import type { HomeSectionProps } from '../sections';
import { ClipsState } from './ClipsState';
import { HomeSection } from './HomeSection';
import { SectionNotice } from './SectionNotice';

/** The clips the backend picks each day, the same for everybody (RNF-07). */
export function DailySection({ id, title }: HomeSectionProps) {
  return (
    <HomeSection id={id} title={title} isLead>
      <ClipsState
        query={useDailyClips()}
        loading={<ClipCarouselSkeleton />}
        empty={<SectionNotice>{t('home.daily.empty')}</SectionNotice>}
      >
        {(clips) => <ClipCarousel clips={clips} labelledBy={id} />}
      </ClipsState>
    </HomeSection>
  );
}
