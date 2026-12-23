import { http, HttpResponse } from 'msw';

import type {
  AppModulesAuthEntrypointsSchemasUserResponse,
  VideoListResponse,
} from '@/shared/api/generated/model';
import type { VideoWithSeen } from '@/shared/api/proposed';

import { exampleVideos } from './videos';

/**
 * A small backend for the example data and the tests: it answers like the real one where the
 * contract exists, and like docs/notes/backend.md proposes where it does not.
 */

const API = '/api';

export const exampleUser: AppModulesAuthEntrypointsSchemasUserResponse = {
  id: 'user-ada',
  username: 'ada',
  display_name: 'Ada',
  bio: null,
  role: 'user',
  auth_provider: 'local',
  is_active: true,
  ldap: false,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
  last_login_at: null,
  last_seen_version: null,
  oidc_email: null,
  oidc_groups: [],
  oidc_name: null,
  oidc_subject: null,
};

const isSignedIn = (request: Request) => request.headers.has('Authorization');

function compare(a: VideoWithSeen, b: VideoWithSeen, sortBy: string): number {
  const byField =
    sortBy === 'favorite_count'
      ? a.favorite_count - b.favorite_count
      : a.created_at.localeCompare(b.created_at);
  return byField === 0 ? b.id.localeCompare(a.id) : byField;
}

/** A flat picture whose colour depends on the id, so two clips are told apart. */
function picture(seed: string, width: number, height: number) {
  const hash = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);
  // The golden angle keeps the colours of consecutive ids apart.
  const hue = (hash * 137) % 360;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">` +
    `<linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 45% 42%)"/>` +
    `<stop offset="1" stop-color="hsl(${(hue + 50) % 360} 55% 16%)"/></linearGradient>` +
    `<rect width="100%" height="100%" fill="url(#g)"/>` +
    `<circle cx="70%" cy="35%" r="22%" fill="hsl(${hue} 60% 70% / .35)"/></svg>`;
  return new HttpResponse(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}

export function createHandlers(source: readonly VideoWithSeen[] = exampleVideos) {
  const seen = new Set(source.filter((video) => video.is_seen).map((video) => video.id));

  const visibleTo = (request: Request) =>
    source
      .filter((video) => isSignedIn(request) || !video.is_registered_only)
      .map((video) => ({ ...video, is_seen: isSignedIn(request) && seen.has(video.id) }));

  return [
    http.get(`${API}/auth/me`, ({ request }) =>
      isSignedIn(request)
        ? HttpResponse.json(exampleUser)
        : HttpResponse.json({ detail: 'Not authenticated' }, { status: 401 }),
    ),

    // Before `/videos/:id`, as the backend will have to declare it.
    http.get(`${API}/videos/daily`, ({ request }) =>
      HttpResponse.json({
        date: '2026-12-20',
        items: visibleTo(request)
          .filter((video) => video.processing_status === 'ready' && !video.is_registered_only)
          .slice(4, 9),
      }),
    ),

    http.get(`${API}/videos`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const limit = Number(query.get('limit') ?? 20);
      const offset = Number(query.get('offset') ?? 0);
      const direction = query.get('sort_direction') === 'asc' ? 1 : -1;
      const sortBy = query.get('sort_by') ?? 'created_at';

      const matches = visibleTo(request)
        .filter((video) => query.get('seen') !== 'false' || !video.is_seen)
        .sort((a, b) => direction * compare(a, b, sortBy));

      return HttpResponse.json<VideoListResponse>({
        items: matches.slice(offset, offset + limit),
        total: matches.length,
        limit,
        offset,
      });
    }),

    http.post(`${API}/interactions/me/seen-videos`, ({ request }) => {
      const marked = visibleTo(request).filter((video) => !video.is_seen);
      marked.forEach((video) => seen.add(video.id));
      return HttpResponse.json({ video_ids: marked.map((video) => video.id) });
    }),

    http.delete<never, { video_ids: string[] }>(
      `${API}/interactions/me/seen-videos`,
      async ({ request }) => {
        const { video_ids: ids } = await request.json();
        ids.forEach((id) => seen.delete(id));
        return new HttpResponse(null, { status: 204 });
      },
    ),

    http.get<{ id: string }>(`${API}/videos/:id/thumbnail`, ({ params }) =>
      source.some((video) => video.id === params.id)
        ? picture(params.id, 1280, 720)
        : HttpResponse.json({ detail: 'Video not found' }, { status: 404 }),
    ),

    http.get<{ id: string }>(`${API}/example/covers/:id`, ({ params }) =>
      picture(params.id, 200, 300),
    ),
  ];
}
