import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { VideoListResponse } from '@/shared/api/generated/model';
import {
  getListVideosVideosGetQueryKey,
  getListVideosVideosGetQueryOptions,
} from '@/shared/api/generated/videos/videos';
import type { VideoWithSeen } from '@/shared/api/proposed';
import {
  dailyVideosQueryKey,
  getDailyVideos,
  listUnseenVideos,
  markAllVideosSeen,
  unmarkVideosSeen,
  unseenVideosQueryKey,
} from '@/shared/api/proposed';

import { toPlayableClips } from './clip';

/**
 * Server data of the clip rows. Query keys always come from the generated client or from
 * `proposed.ts`, never from a string written here: when a path changes, invalidation follows.
 */

/** Clips in a row of the Home, on every screen: its columns are divisors of 8. */
export const CLIPS_PER_SECTION = 8;
export const DAILY_CLIPS = 5;

// Twice what is shown: videos still being processed come in the list and are left out.
const SECTION_LIMIT = CLIPS_PER_SECTION * 2;

const toSection = ({ items }: VideoListResponse) => toPlayableClips(items, CLIPS_PER_SECTION);
const toDaily = (videos: VideoWithSeen[]) => toPlayableClips(videos, DAILY_CLIPS);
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

const unseenParams = { sort_by: 'favorite_count', sort_direction: 'desc', limit: SECTION_LIMIT };

const unseenVideosQuery = () =>
  queryOptions({
    queryKey: unseenVideosQueryKey(unseenParams),
    queryFn: ({ signal }) => listUnseenVideos(unseenParams, { signal }),
  });

/** What the signed-in person has not seen, most favourited first. Needs `seenClips`. */
export function useUnseenClips() {
  return useQuery({ ...unseenVideosQuery(), select: toSection });
}

const dailyVideosQuery = () =>
  queryOptions({
    queryKey: dailyVideosQueryKey,
    queryFn: ({ signal }) => getDailyVideos({ signal }),
  });

/** The clips of the day. Needs `dailyClips`. */
export function useDailyClips() {
  return useQuery({ ...dailyVideosQuery(), select: toDaily });
}

/** Marks every clip as seen, and takes back exactly what the last call marked. */
export function useMarkAllSeen() {
  const queryClient = useQueryClient();

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getListVideosVideosGetQueryKey() }),
      queryClient.invalidateQueries({ queryKey: dailyVideosQueryKey }),
    ]);

  const mark = useMutation({ mutationFn: markAllVideosSeen, onSuccess: refresh });
  const undo = useMutation({
    mutationFn: unmarkVideosSeen,
    onSuccess: () => {
      mark.reset();
      return refresh();
    },
  });

  const marked = mark.data ?? [];

  return {
    markAll: () => mark.mutate(),
    undo: () => undo.mutate(marked),
    canUndo: marked.length > 0,
    isPending: mark.isPending || undo.isPending,
    isError: mark.isError || undo.isError,
  };
}
