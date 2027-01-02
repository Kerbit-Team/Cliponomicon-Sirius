import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';

import {
  exploreItem,
  exploreItems,
  homeItem,
  libraryItem,
  signInItem,
  youItem,
  youItems,
} from '../nav-items';
import { NavButton } from './NavButton';
import { NavGroup } from './NavGroup';

/** The whole menu: fixed beside the page on a wide screen, and inside the drawer on the rest. */
export function SideNav({ session, className }: { session: Session; className?: string }) {
  return (
    <nav aria-label={t('nav.label')} className={cn('flex w-60 flex-none flex-col p-3', className)}>
      <NavGroup items={[homeItem, libraryItem]} />
      <hr className="my-3 border-surface-raised" />
      <NavGroup title={t(exploreItem.label)} items={exploreItems} />
      <hr className="my-3 border-surface-raised" />
      {session.status === 'anonymous' ? (
        <div className="mx-1 flex flex-col items-start gap-3 rounded-xl bg-surface p-4">
          <p className="leading-normal text-content-muted">{t('nav.signInHint')}</p>
          <NavButton item={signInItem}>{t(signInItem.label)}</NavButton>
        </div>
      ) : (
        <NavGroup title={t(youItem.label)} items={youItems} />
      )}
    </nav>
  );
}
