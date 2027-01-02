import { useSession } from '@/features/auth';

import type { HomeSectionProps } from '../sections';
import { HomeSection } from './HomeSection';
import { SectionGridSkeleton } from './SectionGridSkeleton';
import { UnseenClips } from './UnseenClips';

/**
 * What the person has not seen, most favourited first (RF-02). Signed out there is nothing to
 * tell apart, and the backend answers 401, so the section only exists with a session.
 */
export function RecommendedSection({ id, title }: HomeSectionProps) {
  const session = useSession();

  switch (session.status) {
    case 'anonymous':
      return null;
    case 'loading':
      // Its place is kept, so what comes below does not jump when the session arrives.
      return (
        <HomeSection id={id} title={title}>
          <SectionGridSkeleton />
        </HomeSection>
      );
    // The request for the clips carries the token, whoever it belongs to.
    case 'unknown':
    case 'signed-in':
      return <UnseenClips id={id} title={title} />;
  }
}
