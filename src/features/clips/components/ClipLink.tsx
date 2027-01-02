import { Link } from '@tanstack/react-router';
import { useState, type ReactNode, type RefObject } from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';

import type { Clip } from '../clip';

/** Whether the browser hides part of a text to make it fit. */
function isCut(element: HTMLElement): boolean {
  return element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;
}

interface ClipLinkProps {
  clip: Clip;
  className: string;
  'aria-label'?: string;
  /** The texts that may not fit. */
  texts: readonly RefObject<HTMLElement | null>[];
  /** What the tooltip opens under. */
  anchor: RefObject<HTMLElement | null>;
  children?: ReactNode;
}

/**
 * The link that opens a clip. It covers the whole piece, so the pointer is always on it and never
 * on the texts underneath: that is why it is the one that shows whole the ones that did not fit.
 */
export function ClipLink({ clip, texts, anchor, ...link }: ClipLinkProps) {
  const [open, setOpen] = useState(false);
  const [cutTexts, setCutTexts] = useState<readonly string[]>([]);

  function onOpenChange(wantsOpen: boolean) {
    if (!wantsOpen) {
      setOpen(false);
      return;
    }
    const cut = texts
      .map((text) => text.current)
      .filter((element) => element !== null)
      .filter(isCut)
      .map((element) => element.textContent);
    setCutTexts(cut);
    setOpen(cut.length > 0);
  }

  return (
    <Tooltip open={open} onOpenChange={onOpenChange}>
      <TooltipTrigger render={<Link to="/clip/$clipId" params={{ clipId: clip.id }} {...link} />} />
      <TooltipContent anchor={anchor}>
        {cutTexts.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}
