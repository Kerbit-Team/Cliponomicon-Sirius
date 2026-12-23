import { resolveApiUrl } from '@/shared/api/http';
import type { VideoWithSeen } from '@/shared/api/proposed';
import { parseApiDate } from '@/shared/lib/format';

/**
 * A clip as cards and carousels show it. Components read this shape and never the backend's, so a
 * contract change stops at `toClip`. It is not enough to edit a clip: that starts from the full
 * detail (docs/rules/mistakes.md).
 */
export interface Clip {
  id: string;
  title: string;
  author: string;
  /** When it was recorded, or uploaded if nobody said. In ms. */
  date: number;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  category: { name: string; coverUrl: string | null } | null;
  isEdited: boolean;
  isSeen: boolean;
  isRegisteredOnly: boolean;
}

export function toClip(video: VideoWithSeen): Clip {
  const category = video.categories[0];
  return {
    id: video.id,
    title: video.title,
    author: video.owner.username,
    date: parseApiDate(video.source_created_at ?? video.created_at),
    durationSeconds: video.duration_seconds,
    thumbnailUrl: video.thumbnail_url === null ? null : resolveApiUrl(video.thumbnail_url),
    category: category
      ? {
          name: category.name,
          coverUrl: category.thumbnail_vertical_url ?? category.thumbnail_horizontal_url,
        }
      : null,
    isEdited: video.edited,
    isSeen: video.is_seen ?? false,
    isRegisteredOnly: video.is_registered_only,
  };
}

/** The first `count` clips that can be played: a list also brings pending and failed videos. */
export function toPlayableClips(videos: readonly VideoWithSeen[], count: number): Clip[] {
  return videos
    .filter((video) => video.processing_status === 'ready')
    .slice(0, count)
    .map(toClip);
}
