import { ChevronDown } from 'lucide-react';

import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';

interface FoldButtonProps {
  /** The title of what it folds. */
  section: string;
  isFolded: boolean;
  onChange: (isFolded: boolean) => void;
}

/** Only on a phone: on a wider screen the sections are always unfolded. */
export function FoldButton({ section, isFolded, onChange }: FoldButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-expanded={!isFolded}
      aria-label={t(isFolded ? 'home.section.expand' : 'home.section.collapse', { section })}
      onClick={() => onChange(!isFolded)}
      className="md:hidden"
    >
      <ChevronDown
        aria-hidden
        className={cn(
          'size-5.5 transition-transform motion-reduce:transition-none',
          !isFolded && 'rotate-180',
        )}
        strokeWidth={2.4}
      />
    </Button>
  );
}
