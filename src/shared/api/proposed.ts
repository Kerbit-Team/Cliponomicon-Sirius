import { z } from 'zod';

import type {
  ListVideosVideosGetParams,
  VideoDetailResponse,
  VideoListResponse,
} from './generated/model';
import {
  getListVideosVideosGetQueryKey,
  getListVideosVideosGetUrl,
} from './generated/videos/videos';
import { http } from './http';

/**
 * Endpoints the frontend needs and the backend does not have yet, in the shape proposed in
 * docs/notes/backend.md ("Forma propuesta para la Home"). Nobody has agreed to it.
 *
 * `available` says which ones exist. While one does not, the UI shows a placeholder and never
 * calls it. When it lands in `openapi.json`, use the generated client and delete its part here.
 */
const available = {
  /** `GET /videos/daily` */
  dailyClips: false,
  /** `is_seen`, `GET /videos?seen=false` and `/interactions/me/seen-videos` */
  seenClips: false,
};

export type ProposedFeature = keyof typeof available;

export function isAvailable(feature: ProposedFeature): boolean {
  return available[feature];
}

/** Seam for tests and the example data, which do answer the proposed endpoints. */
export function setAvailable(features: Partial<Record<ProposedFeature, boolean>>): void {
  Object.assign(available, features);
}

/** A video as the backend sends it, plus whether the current person has seen it. */
export type VideoWithSeen = VideoDetailResponse & { is_seen?: boolean };

// The videos inside have a generated type; only the new envelope is checked in full.
const videoSchema = z.custom<VideoWithSeen>(
  (value) => z.object({ id: z.string(), title: z.string() }).safeParse(value).success,
);
const dailyVideosSchema = z.object({ date: z.string(), items: z.array(videoSchema) });
const seenVideosSchema = z.object({ video_ids: z.array(z.string()) });

interface RequestOptions {
  signal?: AbortSignal;
}

export const dailyVideosQueryKey = ['/videos/daily'] as const;

/** The videos of the day: the same for everybody until the day changes. */
export async function getDailyVideos({ signal }: RequestOptions = {}): Promise<VideoWithSeen[]> {
  const body = await http<unknown>('/videos/daily', { signal: signal ?? null });
  return dailyVideosSchema.parse(body).items;
}

/** Starts like every other video list, so invalidating the lists reaches this one too. */
export function unseenVideosQueryKey(params: ListVideosVideosGetParams) {
  return [...getListVideosVideosGetQueryKey(), { ...params, seen: false }] as const;
}

/** `GET /videos`, only with what the current person has not seen. */
export function listUnseenVideos(
  params: ListVideosVideosGetParams,
  { signal }: RequestOptions = {},
): Promise<VideoListResponse> {
  const url = getListVideosVideosGetUrl(params);
  return http(`${url}${url.includes('?') ? '&' : '?'}seen=false`, { signal: signal ?? null });
}

/** Marks every video as seen. Resolves to the ids this call marked, which is what undo takes. */
export async function markAllVideosSeen(): Promise<string[]> {
  const body = await http<unknown>('/interactions/me/seen-videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ all: true }),
  });
  return seenVideosSchema.parse(body).video_ids;
}

export function unmarkVideosSeen(videoIds: readonly string[]): Promise<void> {
  return http('/interactions/me/seen-videos', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ video_ids: videoIds }),
  });
}
