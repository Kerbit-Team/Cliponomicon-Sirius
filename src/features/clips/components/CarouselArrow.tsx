import type { LucideIcon } from 'lucide-react';

import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';

interface CarouselArrowProps {
  icon: LucideIcon;
  label: string;
  /** The side it is on. */
  className: string;
  onClick: () => void;
}

export function CarouselArrow({ icon: Icon, label, className, onClick }: CarouselArrowProps) {
  return (
    <Button
      variant="outline"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'absolute top-1/2 z-30 size-9 -translate-y-1/2 bg-canvas/85 px-0 md:size-12',
        className,
      )}
    >
      <Icon aria-hidden className="size-4.5 md:size-5.5" strokeWidth={2.4} />
    </Button>
  );
}
