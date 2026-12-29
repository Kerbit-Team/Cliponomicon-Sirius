import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';

import { useClipTotal } from '@/features/clips';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { formatCount } from '@/shared/lib/format';
import { buttonVariants } from '@/shared/ui/button';

import { CLIPS_PER_SECTION } from '../section-size';

/** The way to every clip. Always there, whatever happened to the sections above. */
export function LibraryLink() {
  const total = useClipTotal(CLIPS_PER_SECTION) ?? 0;

  return (
    <div className="flex justify-center border-t border-surface-raised pt-6 max-md:mx-4 md:pt-8">
      <Link
        to="/biblioteca"
        className={cn(
          buttonVariants({ variant: 'secondary' }),
          'h-12 pr-5 pl-6 text-card max-md:flex-1',
        )}
      >
        {total > 1
          ? t('home.library.linkWithCount', { count: formatCount(total) })
          : t('home.library.link')}
        <ChevronRight aria-hidden className="size-4.5" strokeWidth={2.4} />
      </Link>
    </div>
  );
}
