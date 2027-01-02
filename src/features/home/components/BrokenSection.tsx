import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useState } from 'react';

import type { HomeSectionProps } from '../sections';
import { HomeSection } from './HomeSection';
import { LoadError } from './LoadError';

interface BrokenSectionProps extends HomeSectionProps {
  /** The data of the section, and of no other. */
  queryKey: QueryKey;
  reset: () => void;
}

/** A section that broke while it was being drawn, with the notice of a request that failed. */
export function BrokenSection({ id, title, queryKey, reset }: BrokenSectionProps) {
  const queryClient = useQueryClient();
  const [isRetrying, setIsRetrying] = useState(false);

  async function retry() {
    setIsRetrying(true);
    // The data that broke it is still in the cache: drawing it again would break it again.
    await queryClient.invalidateQueries({ queryKey, exact: true, refetchType: 'all' });
    setIsRetrying(false);
    reset();
  }

  return (
    <HomeSection id={id} title={title}>
      <LoadError onRetry={() => void retry()} isRetrying={isRetrying} />
    </HomeSection>
  );
}
