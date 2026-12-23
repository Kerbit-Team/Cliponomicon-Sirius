import { Plus } from 'lucide-react';

import type { SessionUser } from '@/features/auth';
import { t } from '@/shared/i18n';

import { exploreItem, homeItem, libraryItem, signInItem, youItem } from './nav-items';
import { NavEntry } from './NavEntry';

/** The menu of a phone, always within reach of the thumb. */
export function BottomNav({ user }: { user: SessionUser | null }) {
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
        {user && (
          <li>
            <button
              type="button"
              disabled
              title={t('nav.comingSoon')}
              aria-label={t('nav.items.upload')}
              className="grid h-9 w-12 cursor-not-allowed place-items-center rounded-full bg-accent-strong opacity-60"
            >
              <Plus aria-hidden className="size-5.5" strokeWidth={2.4} />
            </button>
          </li>
        )}
        <li>
          <NavEntry item={exploreItem} variant="bar" />
        </li>
        <li>
          <NavEntry item={user ? youItem : signInItem} variant="bar" />
        </li>
      </ul>
    </nav>
  );
}
