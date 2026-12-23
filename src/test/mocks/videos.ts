import type { VideoCategoryResponse, VideoDetailResponse } from '@/shared/api/generated/model';

/**
 * Example videos, typed with the generated client so a contract change breaks them at compile
 * time. They include the edge cases a screen has to survive, not only the pretty ones.
 */

function makeCategory(name: string, hasCover = true): VideoCategoryResponse {
  const id = `category-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return {
    id,
    name,
    source: 'custom',
    steam_appid: null,
    steamgriddb_game_id: null,
    thumbnail_horizontal_url: null,
    thumbnail_vertical_url: hasCover ? `/api/example/covers/${id}` : null,
  };
}

/** A processed public video. Override only what a test is about. */
export function makeVideo(
  overrides: Partial<VideoDetailResponse> & { id: string },
): VideoDetailResponse {
  const { id } = overrides;
  return {
    title: `Clip ${id}`,
    description: '',
    original_filename: `${id}.mp4`,
    owner: { id: 'user-ada', username: 'ada', display_name: null },
    categories: [],
    tags: [],
    variants: [],
    reactions: [],
    aspect_ratio: null,
    width: 1920,
    height: 1080,
    duration_seconds: 20,
    created_at: '2026-12-01T18:00:00',
    updated_at: '2026-12-01T18:00:00',
    source_created_at: null,
    edited: false,
    edited_at: null,
    is_owner: false,
    is_favorite: false,
    can_edit: false,
    can_delete: false,
    favorite_count: 0,
    popularity_score: 0,
    processing_status: 'ready',
    latest_processing_error: null,
    playback_url: `/videos/${id}/stream`,
    clip_url: `/clip/${id}`,
    download_url: `/videos/${id}/download`,
    thumbnail_url: `/videos/${id}/thumbnail`,
    thumbnail_path: `${id}.jpg`,
    comment_count: 0,
    thumbnail_status: 'ready',
    thumbnail_error: null,
    seen: false,
    seen_at: null,
    ...overrides,
  };
}

const SPACE = makeCategory('Naves y contrabando');
const CARAVAN = makeCategory('Caravana cuesta abajo');
const LAB = makeCategory('Laboratorio subterráneo');
const LONG = makeCategory('La crónica interminable del reino que se cayó del cielo');
const NO_COVER = makeCategory('Eslabón perdido', false);

const TITLES: readonly [title: string, category: VideoCategoryResponse][] = [
  ['Aterrizaje de emergencia', SPACE],
  ['La nevera también viaja', CARAVAN],
  ['No abras esa puerta', LAB],
  ['Rotación perfecta', LONG],
  ['Salto de fe', CARAVAN],
  ['El guardia no lo vio venir', LAB],
  ['Carga mal asegurada', SPACE],
  ['Abrazo no solicitado', NO_COVER],
  ['Quién ha tocado el volante', CARAVAN],
  ['Plan infalible, segunda parte', SPACE],
  ['Silencio en el pasillo', LAB],
  ['Puente provisional', LONG],
  ['Marcha atrás', CARAVAN],
  ['Gravedad cero', SPACE],
  ['Era un atajo', CARAVAN],
  ['Ascensor ocupado', LAB],
  ['Atraque a ciegas', SPACE],
  ['El último en salir', LAB],
  ['Escudo de madera', LONG],
  ['Nadie dijo que fuera fácil', NO_COVER],
];

const OWNERS = [
  { id: 'user-ada', username: 'ada', display_name: null },
  { id: 'user-linus', username: 'linus', display_name: null },
  { id: 'user-long', username: 'un_nombre_de_usuario_bastante_largo', display_name: null },
] as const;

const DAY_MS = 86_400_000;
const NEWEST = Date.UTC(2026, 11, 20, 18);

/** The backend sends dates without a time zone. */
function daysBeforeNewest(days: number): string {
  return new Date(NEWEST - days * DAY_MS).toISOString().slice(0, 19);
}

const EDGE_CASES: Readonly<Record<number, Partial<VideoDetailResponse>>> = {
  1: { edited: true, seen: true },
  // Nobody can play it yet: the Home leaves it out.
  3: { processing_status: 'pending', playback_url: null, thumbnail_url: null },
  4: {
    title:
      'Este título es larguísimo a propósito, para comprobar que la card aguanta los doscientos ' +
      'cincuenta y cinco caracteres que admite el backend sin romper la rejilla, sin empujar a ' +
      'las demás cards y sin tapar la portada del juego ni el menú del clip.',
  },
  5: { thumbnail_url: '/videos/missing/thumbnail' },
  6: { categories: [] },
  7: { seen: true },
};

export const exampleVideos: readonly VideoDetailResponse[] = TITLES.map(
  ([title, category], index) =>
    makeVideo({
      id: `example-${index + 1}`,
      title,
      owner: OWNERS[index % 7 === 6 ? 2 : index % 2 === 0 ? 0 : 1],
      categories: [category],
      duration_seconds: 4 + ((index * 17) % 90),
      favorite_count: (index * 7) % 11,
      created_at: daysBeforeNewest(index),
      source_created_at: daysBeforeNewest(index + 3),
      ...EDGE_CASES[index],
    }),
);
