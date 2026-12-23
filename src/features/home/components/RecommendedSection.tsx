import { CheckCheck, CircleCheck } from 'lucide-react';

import { useSession } from '@/features/auth';
import { useMarkAllSeen, useUnseenClips } from '@/features/clips';
import { isAvailable } from '@/shared/api/proposed';
import { t } from '@/shared/i18n';

import { HomeSection } from './HomeSection';
import { SectionGrid, SectionGridPlaceholder, SectionGridSkeleton } from './SectionGrid';
import { ClipsState, ComingSoon, NoticeButton, SectionNotice } from './SectionStates';

const HEADING_ID = 'home-recommended';

/**
 * What the person has not seen, most favourited first (RF-02). Signed out there is nothing to
 * tell apart, so the section only exists with a session, except as a placeholder.
 */
export function RecommendedSection() {
  const user = useSession();

  if (!isAvailable('seenClips')) {
    return (
      <HomeSection id={HEADING_ID} title={t('home.recommended.title')}>
        <ComingSoon outline={<SectionGridPlaceholder />} />
      </HomeSection>
    );
  }
  return user && <UnseenClips />;
}

function UnseenClips() {
  const unseen = useUnseenClips();
  const seen = useMarkAllSeen();
  const hasClips = unseen.data !== undefined && unseen.data.length > 0;

  return (
    <HomeSection
      id={HEADING_ID}
      title={t('home.recommended.title')}
      foldable={hasClips}
      actions={
        hasClips && (
          <button
            type="button"
            onClick={seen.markAll}
            disabled={seen.isPending}
            title={t('home.recommended.markAll')}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-line font-medium hover:bg-surface-raised disabled:cursor-wait disabled:opacity-60 max-md:size-11 md:h-9 md:border md:px-3.5"
          >
            <CheckCheck aria-hidden className="size-5 md:size-4.5" />
            <span className="max-md:sr-only">{t('home.recommended.markAll')}</span>
          </button>
        )
      }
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
            {seen.canUndo && (
              <NoticeButton onClick={seen.undo} disabled={seen.isPending}>
                {t('home.recommended.undo')}
              </NoticeButton>
            )}
          </SectionNotice>
        }
      >
        {(clips) => <SectionGrid clips={clips} />}
      </ClipsState>
    </HomeSection>
  );
}
