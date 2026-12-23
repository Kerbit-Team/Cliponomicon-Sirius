import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { CarouselResponse, VideoListResponse } from '@/shared/api/generated/model';
import { useMarkVideosSeenVideosSeenPost } from '@/shared/api/generated/temporary-links/temporary-links';
import {
  getGetCarouselCarouselGetQueryKey,
  getGetCarouselCarouselGetQueryOptions,
  getListVideosVideosGetQueryKey,
  getListVideosVideosGetQueryOptions,
} from '@/shared/api/generated/videos/videos';

import { toPlayableClips } from './clip';

/**
 * Server data of the clip rows. Query keys always come from the generated client, never from a
 * string written here: when a path changes, invalidation follows.
 */

/** Clips in a row of the Home, on every screen: its columns are divisors of 8. */
export const CLIPS_PER_SECTION = 8;
/** What the carousel has places for. The backend does not say how many it picks. */
export const DAILY_CLIPS = 5;

// Twice what is shown: videos still being processed come in the list and are left out.
const SECTION_LIMIT = CLIPS_PER_SECTION * 2;

const toSection = ({ items }: VideoListResponse) => toPlayableClips(items, CLIPS_PER_SECTION);
const toDaily = ({ items }: CarouselResponse) => toPlayableClips(items, DAILY_CLIPS);
const toTotal = ({ total }: VideoListResponse) => total;

/** The last uploads. Exported so a route can start loading them before it renders. */
export const recentVideosQuery = () =>
  getListVideosVideosGetQueryOptions({
    sort_by: 'created_at',
    sort_direction: 'desc',
    limit: SECTION_LIMIT,
  });

export function useRecentClips() {
  return useQuery({ ...recentVideosQuery(), select: toSection });
}

/** How many videos the viewer can list, from the same request as `useRecentClips`. */
export function useClipTotal(): number | undefined {
  return useQuery({ ...recentVideosQuery(), select: toTotal }).data;
}

/** What the signed-in person has not seen, most favourited first. Without a session, a 401. */
export function useUnseenClips() {
  return useQuery({
    ...getListVideosVideosGetQueryOptions({
      seen: false,
      sort_by: 'favorite_count',
      sort_direction: 'desc',
      limit: SECTION_LIMIT,
    }),
    select: toSection,
  });
}

/** The videos of the day. Exported so a route can start loading them before it renders. */
export const dailyVideosQuery = () => getGetCarouselCarouselGetQueryOptions();

export function useDailyClips() {
  return useQuery({ ...dailyVideosQuery(), select: toDaily });
}

/** Marks every clip the person may see as seen. There is no way back. */
export function useMarkAllSeen() {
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

  return { markAll: () => mutate({ data: { all: true } }), isPending, isError };
}
