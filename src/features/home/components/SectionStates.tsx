import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import type { Clip } from '@/features/clips';
import { t } from '@/shared/i18n';

/** A message in the place of the clips. */
export function SectionNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-surface px-6 py-5 max-md:mx-4">
      {children}
    </div>
  );
}

export function NoticeButton(props: { onClick: () => void; disabled: boolean; children: string }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className="h-9 cursor-pointer rounded-full border border-line px-4 font-medium hover:bg-surface-raised disabled:cursor-wait disabled:opacity-60"
    >
      {props.children}
    </button>
  );
}

interface ClipsStateProps {
  query: UseQueryResult<Clip[], unknown>;
  loading: ReactNode;
  empty: ReactNode;
  children: (clips: readonly Clip[]) => ReactNode;
}

/** The four states of a section. Clips already loaded stay when a later refresh fails. */
export function ClipsState({ query, loading, empty, children }: ClipsStateProps) {
  if (query.data) {
    return query.data.length > 0 ? children(query.data) : empty;
  }
  if (query.isError) {
    return (
      <SectionNotice>
        <p role="alert" className="flex-1">
          {t('home.loadError.body')}
        </p>
        <NoticeButton onClick={() => void query.refetch()} disabled={query.isFetching}>
          {t('home.loadError.retry')}
        </NoticeButton>
      </SectionNotice>
    );
  }
  return loading;
}

/** Holds the place of a section whose endpoint the backend does not have yet. */
export function ComingSoon({ outline }: { outline: ReactNode }) {
  return (
    <div className="relative">
      {outline}
      <p className="absolute inset-0 grid place-items-center">
        <span className="rounded-full border border-line bg-canvas/85 px-4 py-2 font-semibold">
          {t('home.comingSoon')}
        </span>
      </p>
    </div>
  );
}
