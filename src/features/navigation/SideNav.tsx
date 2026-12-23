import type { SessionUser } from '@/features/auth';
import { t } from '@/shared/i18n';

import {
  exploreItem,
  exploreItems,
  homeItem,
  libraryItem,
  signInItem,
  youItem,
  youItems,
  type NavItem,
} from './nav-items';
import { NavEntry } from './NavEntry';

function Group({ title, items }: { title?: string; items: readonly NavItem[] }) {
  return (
    <div className="flex flex-col gap-0.5">
      {title !== undefined && <p className="mx-3 mb-1.5 text-card font-bold">{title}</p>}
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.label}>
            <NavEntry item={item} variant="row" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The whole menu: fixed beside the page on a wide screen, and inside the drawer on the rest. */
export function SideNav({ user, className }: { user: SessionUser | null; className: string }) {
  return (
    <nav aria-label={t('nav.label')} className={`w-60 flex-none flex-col p-3 ${className}`}>
      <Group items={[homeItem, libraryItem]} />
      <hr className="my-3 border-surface-raised" />
      <Group title={t(exploreItem.label)} items={exploreItems} />
      <hr className="my-3 border-surface-raised" />
      {user ? (
        <Group title={t(youItem.label)} items={youItems} />
      ) : (
        <div className="mx-1 flex flex-col gap-3 rounded-xl bg-surface p-4">
          <p className="leading-normal text-content-muted">{t('nav.signInHint')}</p>
          <button
            type="button"
            disabled
            title={t('nav.comingSoon')}
            className="h-9 cursor-not-allowed self-start rounded-full bg-accent-strong px-4 font-semibold opacity-60"
          >
            {t(signInItem.label)}
          </button>
        </div>
      )}
    </nav>
  );
}

/** The menu reduced to icons, between a phone and a wide screen. */
export function NavRail({ className }: { className: string }) {
  return (
    <nav aria-label={t('nav.label')} className={`w-19 flex-none px-1 py-1.5 ${className}`}>
      <ul className="flex flex-col gap-1">
        {[homeItem, libraryItem, exploreItem, youItem].map((item) => (
          <li key={item.label}>
            <NavEntry item={item} variant="rail" />
          </li>
        ))}
      </ul>
    </nav>
  );
}
