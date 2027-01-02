import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

import { cn } from '@/shared/lib/cn';

/** Mounted once, in App: a second tooltip opens at once while the pointer moves between them. */
export function TooltipProvider({ delay = 400, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />;
}

/**
 * A text for whoever points at something or reaches it with the keyboard. A touch screen never
 * shows it and a screen reader does not read it, so it cannot be the only place that says a thing.
 */
export function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

export function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'anchor' | 'side' | 'sideOffset'>;

export function TooltipContent(props: TooltipContentProps) {
  const { align = 'start', anchor, side = 'bottom', sideOffset = 6, className, ...popup } = props;
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        className="isolate z-50"
        align={align}
        anchor={anchor}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={8}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            'max-w-sm origin-(--transform-origin) rounded-lg border border-line bg-surface-raised px-3 py-1.5 text-meta wrap-anywhere text-content shadow-2xl duration-100 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none',
            className,
          )}
          {...popup}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}
