import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';

import { useClipTotal } from '@/features/clips';
import { t } from '@/shared/i18n';
import { formatCount } from '@/shared/lib/format';

/** The way to every clip. Always there, whatever happened to the sections above. */
export function LibraryLink() {
  const total = useClipTotal() ?? 0;

  return (
    <div className="flex justify-center border-t border-surface-raised pt-6 max-md:mx-4 md:pt-8">
      <Link
        to="/biblioteca"
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-surface-raised pr-5 pl-6 text-card font-semibold hover:bg-line max-md:flex-1"
      >
        {total > 1
          ? t('home.library.linkWithCount', { count: formatCount(total) })
          : t('home.library.link')}
        <ChevronRight aria-hidden className="size-4.5" strokeWidth={2.4} />
      </Link>
    </div>
  );
}
