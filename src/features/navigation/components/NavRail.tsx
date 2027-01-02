import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';

import { exploreItem, homeItem, libraryItem, personItem } from '../nav-items';
import { NavEntry } from './NavEntry';

/** The menu reduced to icons, between a phone and a wide screen. */
export function NavRail({ session, className }: { session: Session; className: string }) {
  return (
    <nav aria-label={t('nav.label')} className={cn('w-19 flex-none px-1 py-1.5', className)}>
      <ul className="flex flex-col gap-1">
        {[homeItem, libraryItem, exploreItem, personItem(session)].map((item) => (
          <li key={item.label}>
            <NavEntry item={item} variant="rail" />
          </li>
        ))}
      </ul>
    </nav>
  );
}
