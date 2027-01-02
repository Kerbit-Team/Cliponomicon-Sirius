import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { CarouselResponse, VideoListResponse } from '@/shared/api/generated/model';
import { useMarkVideosSeenVideosSeenPost } from '@/shared/api/generated/temporary-links/temporary-links';
import {
  getGetCarouselCarouselGetQueryKey,
  getGetCarouselCarouselGetQueryOptions,
  getListVideosVideosGetQueryKey,
  getListVideosVideosGetQueryOptions,
} from '@/shared/api/generated/videos/videos';

import { toClipRow } from './clip';

/**
 * Server data of the clip rows. Query keys always come from the generated client, never from a
 * string written here: when a path changes, invalidation follows. How many clips a row has is up
 * to the page that shows it.
 */

/** What the carousel has places for. The backend does not say how many it picks. */
export const DAILY_CLIPS = 5;

// Seam: twice what is shown, because videos still being processed come in the list and are left
// out here. It goes away when the backend can filter by state (docs/notes/backend.md).
const toLimit = (count: number) => count * 2;

const toRow =
  (count: number) =>
  ({ items }: VideoListResponse) =>
    toClipRow(items, count);
const toDaily = ({ items }: CarouselResponse) => toClipRow(items, DAILY_CLIPS);
const toTotal = ({ total }: VideoListResponse) => total;

/** The last uploads. Exported so a route can start loading them before it renders. */
export const recentVideosQuery = (count: number) =>
  getListVideosVideosGetQueryOptions({
    sort_by: 'created_at',
    sort_direction: 'desc',
    limit: toLimit(count),
  });

export function useRecentClips(count: number) {
  return useQuery({ ...recentVideosQuery(count), select: toRow(count) });
}

/** How many videos the viewer can list, from the request of `useRecentClips(count)`. */
export function useClipTotal(count: number): number | undefined {
  return useQuery({ ...recentVideosQuery(count), select: toTotal }).data;
}

/** What the signed-in person has not seen, most favourited first. Without a session, a 401. */
export const unseenVideosQuery = (count: number) =>
  getListVideosVideosGetQueryOptions({
    seen: false,
    sort_by: 'favorite_count',
    sort_direction: 'desc',
    limit: toLimit(count),
  });

export function useUnseenClips(count: number) {
  return useQuery({ ...unseenVideosQuery(count), select: toRow(count) });
}

/** The videos of the day. Exported so a route can start loading them before it renders. */
export const dailyVideosQuery = () => getGetCarouselCarouselGetQueryOptions();

export function useDailyClips() {
  return useQuery({ ...dailyVideosQuery(), select: toDaily });
}

/** Some clips, by id, or every clip the person may see. */
export type SeenTarget = readonly string[] | 'all';

/** Marks clips as seen, and brings again the rows that say what is seen. */
export function useMarkSeen() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError } = useMarkVideosSeenVideosSeenPost({
    mutation: {
      onSuccess: () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: getListVideosVideosGetQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getGetCarouselCarouselGetQueryKey() }),
        ]),
    },
  });

  const markSeen = (target: SeenTarget) =>
    mutate({ data: target === 'all' ? { all: true } : { video_ids: [...target] } });

  return { markSeen, isPending, isError };
}
