import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';

import { exploreItem, homeItem, libraryItem, personItem, uploadItem } from '../nav-items';
import { NavButton } from './NavButton';
import { NavEntry } from './NavEntry';

/** The menu of a phone, always within reach of the thumb. */
export function BottomNav({ session }: { session: Session }) {
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-raised bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-16 items-stretch *:flex *:flex-1 *:items-center *:justify-center">
        <li>
          <NavEntry item={homeItem} variant="bar" />
        </li>
        <li>
          <NavEntry item={libraryItem} variant="bar" />
        </li>
        {session.status !== 'anonymous' && (
          <li>
            <NavButton item={uploadItem} className="w-12 px-0">
              <uploadItem.icon aria-hidden className="size-5.5" strokeWidth={2.4} />
            </NavButton>
          </li>
        )}
        <li>
          <NavEntry item={exploreItem} variant="bar" />
        </li>
        <li>
          <NavEntry item={personItem(session)} variant="bar" />
        </li>
      </ul>
    </nav>
  );
}
