import type { LucideIcon } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';

/** One mark over a thumbnail: an icon, and its name for whoever points at it. */
export function ClipMark({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <li className="grid size-6 place-items-center rounded-md bg-canvas/90 text-accent-icon" />
        }
      >
        <Icon role="img" aria-label={label} className="size-3.5" strokeWidth={2.2} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
