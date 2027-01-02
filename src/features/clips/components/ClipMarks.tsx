import { Link } from '@tanstack/react-router';
import { Eye, Scissors } from 'lucide-react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';
import { ClipMark } from './ClipMark';

/**
 * What sets a clip apart, over its thumbnail. A clip nobody has seen carries no mark. They sit
 * over the link of the card so that pointing at one says its name, and they are a link too: a
 * click on them, also with Ctrl or the middle button, does what it does on the rest of the card.
 */
export function ClipMarks({ clip }: { clip: Clip }) {
  if (!clip.isSeen && !clip.isEdited) {
    return null;
  }
  return (
    <Link
      to="/clip/$clipId"
      params={{ clipId: clip.id }}
      // The keyboard already stops at the link of the card.
      tabIndex={-1}
      className="absolute top-2 left-2 z-10"
    >
      <ul className="flex gap-1">
        {clip.isSeen && <ClipMark icon={Eye} label={t('clips.marks.seen')} />}
        {clip.isEdited && <ClipMark icon={Scissors} label={t('clips.marks.edited')} />}
      </ul>
    </Link>
  );
}
