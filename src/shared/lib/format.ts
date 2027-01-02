/** How dates, durations and counts are read and shown. The one place that knows the locale. */

const LOCALE = 'es-ES';

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

// `always`: Spanish leaves four-digit numbers ungrouped by default (1210, but 12.100).
const countFormat = new Intl.NumberFormat(LOCALE, { useGrouping: 'always' });

const HAS_TIME_ZONE = /(z|[+-]\d{2}:?\d{2})$/i;

/** Reads a backend date, in ms. It carries no time zone and means UTC. */
export function parseApiDate(text: string): number {
  return Date.parse(HAS_TIME_ZONE.test(text) ? text : `${text}Z`);
}

/** `2 dic 2026`, in the viewer's time zone. */
export function formatDate(ms: number): string {
  return dateFormat.format(ms);
}

/** `0:33`, `12:05` or `1:02:03`. */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

/** `1.210`. */
export function formatCount(count: number): string {
  return countFormat.format(count);
}
