import { CircleCheck } from 'lucide-react';

import { useSession } from '@/features/auth';
import { useMarkAllSeen, useUnseenClips } from '@/features/clips';
import { t } from '@/shared/i18n';

import { HomeSection } from './HomeSection';
import { MarkAllSeen } from './MarkAllSeen';
import { SectionGrid, SectionGridSkeleton } from './SectionGrid';
import { ClipsState, SectionNotice } from './SectionStates';

/**
 * What the person has not seen, most favourited first (RF-02). Signed out there is nothing to
 * tell apart, and the backend answers 401, so the section only exists with a session.
 */
export function RecommendedSection() {
  const user = useSession();
  return user && <UnseenClips />;
}

function UnseenClips() {
  const unseen = useUnseenClips();
  const seen = useMarkAllSeen();
  const hasClips = unseen.data !== undefined && unseen.data.length > 0;

  return (
    <HomeSection
      id="home-recommended"
      title={t('home.recommended.title')}
      foldable={hasClips}
      actions={hasClips && <MarkAllSeen onConfirm={seen.markAll} isPending={seen.isPending} />}
    >
      {seen.isError && (
        <p role="alert" className="mb-4 text-danger max-md:mx-4">
          {t('home.recommended.markError')}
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
        {(clips) => <SectionGrid clips={clips} />}
      </ClipsState>
    </HomeSection>
  );
}
