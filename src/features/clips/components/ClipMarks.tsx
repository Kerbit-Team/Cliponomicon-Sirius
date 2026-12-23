import { Eye, Lock, Scissors, type LucideIcon } from 'lucide-react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';

function Mark({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <li
      title={label}
      className="grid size-6 place-items-center rounded-md bg-canvas/90 text-accent-icon"
    >
      <Icon role="img" aria-label={label} className="size-3.5" strokeWidth={2.2} />
    </li>
  );
}

/** What sets a clip apart, over its thumbnail. A clip nobody has seen carries no mark. */
export function ClipMarks({ clip }: { clip: Clip }) {
  if (!clip.isSeen && !clip.isEdited && !clip.isRegisteredOnly) {
    return null;
  }
  return (
    <ul className="absolute top-2 left-2 flex gap-1">
      {clip.isSeen && <Mark icon={Eye} label={t('clips.marks.seen')} />}
      {clip.isEdited && <Mark icon={Scissors} label={t('clips.marks.edited')} />}
      {clip.isRegisteredOnly && <Mark icon={Lock} label={t('clips.marks.registeredOnly')} />}
    </ul>
  );
}
