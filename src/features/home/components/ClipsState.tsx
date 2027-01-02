import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import type { Clip, ClipRow } from '@/features/clips';
import { t } from '@/shared/i18n';

import { LoadError } from './LoadError';
import { SectionNotice } from './SectionNotice';

interface ClipsStateProps {
  query: UseQueryResult<ClipRow, unknown>;
  loading: ReactNode;
  empty: ReactNode;
  children: (clips: readonly Clip[]) => ReactNode;
}

/** The states of a section. Clips already loaded stay when a later refresh fails. */
export function ClipsState({ query, loading, empty, children }: ClipsStateProps) {
  if (query.data) {
    const { clips, isUnready } = query.data;
    if (clips.length > 0) {
      return children(clips);
    }
    return isUnready ? <SectionNotice>{t('home.unready')}</SectionNotice> : empty;
  }
  if (query.isError) {
    return <LoadError onRetry={() => void query.refetch()} isRetrying={query.isFetching} />;
  }
  return loading;
}
