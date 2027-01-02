import { t } from '@/shared/i18n';
import { formatDate } from '@/shared/lib/format';

import type { Clip } from './clip';

/** Whose the clip is and when it was recorded. */
export function clipByline({ author, date }: Clip): string {
  return t('clips.byline', { author, date: formatDate(date) });
}

/** The same with its game, if it has one, where there is a single line for everything. */
export function clipBylineWithCategory(clip: Clip): string {
  const { author, date, category } = clip;
  return category
    ? t('clips.bylineWithCategory', { author, date: formatDate(date), category: category.name })
    : clipByline(clip);
}
