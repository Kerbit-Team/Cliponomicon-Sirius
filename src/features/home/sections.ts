import type { QueryClient } from '@tanstack/react-query';
import type { ComponentType } from 'react';

import { dailyVideosQuery, recentVideosQuery } from '@/features/clips';
import type { MessageKey } from '@/shared/i18n';

import { DailySection } from './components/DailySection';
import { RecentSection } from './components/RecentSection';
import { RecommendedSection } from './components/RecommendedSection';
import { CLIPS_PER_SECTION } from './section-size';

/** What every section gets from the page, to hand it to its `HomeSection`. */
export interface HomeSectionProps {
  /** Id of its heading. */
  id: string;
  title: string;
}

interface HomeSectionEntry {
  id: string;
  title: MessageKey;
  Section: ComponentType<HomeSectionProps>;
  /** Starts loading its data before the page is drawn. */
  prefetch?: (client: QueryClient) => Promise<void>;
}

/**
 * The sections of the Home, in order. Adding, moving or hiding one is done here and nowhere else:
 * the page and the route only go through the list.
 */
export const HOME_SECTIONS: readonly HomeSectionEntry[] = [
  {
    id: 'home-daily',
    title: 'home.daily.title',
    Section: DailySection,
    prefetch: (client) => client.prefetchQuery(dailyVideosQuery()),
  },
  {
    id: 'home-recommended',
    title: 'home.recommended.title',
    Section: RecommendedSection,
  },
  {
    id: 'home-recent',
    title: 'home.recent.title',
    Section: RecentSection,
    prefetch: (client) => client.prefetchQuery(recentVideosQuery(CLIPS_PER_SECTION)),
  },
];

/** Not to be awaited: the page shows its outlines at once, with the requests already on their way. */
export function prefetchHome(client: QueryClient): void {
  for (const { prefetch } of HOME_SECTIONS) {
    void prefetch?.(client);
  }
}
