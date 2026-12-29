import { useNavigate } from '@tanstack/react-router';
import { Eye, Scissors } from 'lucide-react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';
import { ClipMark } from './ClipMark';

/**
 * What sets a clip apart, over its thumbnail. A clip nobody has seen carries no mark. They sit
 * over the link of the card so that pointing at one says its name; a click still opens the clip.
 */
export function ClipMarks({ clip }: { clip: Clip }) {
  const navigate = useNavigate();

  if (!clip.isSeen && !clip.isEdited) {
    return null;
  }
  return (
    <ul
      onClick={() => void navigate({ to: '/clip/$clipId', params: { clipId: clip.id } })}
      className="absolute top-2 left-2 z-10 flex cursor-pointer gap-1"
    >
      {clip.isSeen && <ClipMark icon={Eye} label={t('clips.marks.seen')} />}
      {clip.isEdited && <ClipMark icon={Scissors} label={t('clips.marks.edited')} />}
    </ul>
  );
}
