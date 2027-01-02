import { useRouter } from '@tanstack/react-router';
import { EllipsisVertical, Link2 } from 'lucide-react';
import { useState } from 'react';

import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

import type { Clip } from '../clip';

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_LABEL = {
  idle: 'clips.menu.copyLink',
  copied: 'clips.menu.linkCopied',
  failed: 'clips.menu.copyFailed',
} as const;

/**
 * The ⋮ of a card.
 *
 * Seam: favourites, seen, edit and delete join it when there is a session to do them with.
 */
export function ClipMenu({ clip }: { clip: Clip }) {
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
      <DropdownMenu modal={false} onOpenChange={(open) => open && setCopyState('idle')}>
        <DropdownMenuTrigger
          aria-label={t('clips.menu.open', { title: clip.title })}
          render={
            <Button
              variant="ghost"
              size="icon-lg"
              className="relative z-10 -mt-1.5 text-content-muted md:-mt-1 md:-mr-2 md:size-8"
            />
          }
        >
          <EllipsisVertical aria-hidden className="size-4.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {/* It stays open, because its text is what says how it went. */}
          <DropdownMenuItem closeOnClick={false} onClick={() => void copyLink()}>
            <Link2 aria-hidden className="size-4.5" />
            {t(COPY_LABEL[copyState])}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" className="sr-only">
        {copyState !== 'idle' && t(COPY_LABEL[copyState])}
      </span>
    </>
  );
}
