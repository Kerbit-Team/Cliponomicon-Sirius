import { useRouter } from '@tanstack/react-router';
import { EllipsisVertical, Link2 } from 'lucide-react';
import { useId, useState } from 'react';

import { t } from '@/shared/i18n';

import type { Clip } from '../clip';

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_LABEL = {
  idle: 'clips.menu.copyLink',
  copied: 'clips.menu.linkCopied',
  failed: 'clips.menu.copyFailed',
} as const;

/**
 * The ⋮ of a card. A native popover: the browser puts it on top, places it next to its button and
 * closes it with Escape or a click outside.
 *
 * Seam: favourites, seen, edit and delete join it when there is a session to do them with.
 */
export function ClipMenu({ clip }: { clip: Clip }) {
  const menuId = useId();
  const router = useRouter();
  const [copyState, setCopyState] = useState<CopyState>('idle');

  async function copyLink() {
    const { href } = router.buildLocation({ to: '/clip/$clipId', params: { clipId: clip.id } });
    try {
      // `clipboard` does not exist on an instance served over plain http.
      await navigator.clipboard.writeText(new URL(href, window.location.origin).href);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        aria-label={t('clips.menu.open', { title: clip.title })}
        className="relative z-10 -mt-1.5 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-content-muted hover:bg-surface-raised md:-mt-1 md:-mr-2 md:size-8"
      >
        <EllipsisVertical aria-hidden className="size-4.5" />
      </button>
      <div
        id={menuId}
        popover="auto"
        onToggle={() => setCopyState('idle')}
        className="m-0 mt-1 w-60 rounded-xl bg-surface-raised py-2 text-sm text-content shadow-2xl [position-area:bottom_span-left] [position-try-fallbacks:flip-block]"
      >
        <button
          type="button"
          onClick={() => void copyLink()}
          className="flex h-10 w-full cursor-pointer items-center gap-3 px-4 hover:bg-line"
        >
          <Link2 aria-hidden className="size-4.5" />
          {t(COPY_LABEL[copyState])}
        </button>
        {/* Outside the button: a live region inside it would take away its accessible name. */}
        <span role="status" className="sr-only">
          {copyState !== 'idle' && t(COPY_LABEL[copyState])}
        </span>
      </div>
    </>
  );
}
