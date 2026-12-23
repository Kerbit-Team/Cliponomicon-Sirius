import { useRef, type MouseEvent, type ReactNode } from 'react';

import { useSession } from '@/features/auth';
import { t } from '@/shared/i18n';
import { usePreference } from '@/shared/lib/use-preference';

import { BottomNav } from './BottomNav';
import { NavRail, SideNav } from './SideNav';
import { Brand, MenuButton, TopBar } from './TopBar';

const CONTENT_ID = 'content';
const FIXED_BESIDE_PAGE = 'sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto';

const decodeBoolean = (stored: unknown) => (typeof stored === 'boolean' ? stored : undefined);

/**
 * What surrounds every page. From 1280px, the full sidebar, which ☰ folds into the rail and the
 * browser remembers. From 768px, the rail, and ☰ opens the full menu over the page. Below, a bar
 * at the bottom. The width is decided in CSS alone.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const user = useSession();
  const [collapsed, setCollapsed] = usePreference('nav-collapsed', false, decodeBoolean);
  const drawer = useRef<HTMLDialogElement>(null);

  const closeDrawer = () => drawer.current?.close();

  function onDrawerClick(event: MouseEvent<HTMLDialogElement>) {
    const { target } = event;
    // The dialog itself is only hit through its backdrop: its content fills it.
    const isBackdrop = target === event.currentTarget;
    const isLink = target instanceof Element && target.closest('a') !== null;
    if (isBackdrop || isLink) {
      closeDrawer();
    }
  }

  return (
    <div className="min-h-dvh bg-canvas text-sm text-content">
      <a
        href={`#${CONTENT_ID}`}
        className="sr-only z-50 rounded-full bg-accent-strong px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('nav.skipToContent')}
      </a>
      <TopBar
        user={user}
        onToggleSidebar={() => setCollapsed(!collapsed)}
        onOpenDrawer={() => drawer.current?.showModal()}
      />
      <div className="flex items-start">
        <SideNav
          user={user}
          className={`${FIXED_BESIDE_PAGE} hidden ${collapsed ? '' : 'xl:flex'}`}
        />
        <NavRail className={`${FIXED_BESIDE_PAGE} max-md:hidden ${collapsed ? '' : 'xl:hidden'}`} />
        <main id={CONTENT_ID} tabIndex={-1} className="min-w-0 flex-1 outline-none max-md:pb-22">
          {children}
        </main>
      </div>
      <BottomNav user={user} />

      <dialog
        ref={drawer}
        aria-label={t('nav.label')}
        onClick={onDrawerClick}
        className="m-0 h-dvh max-h-none bg-canvas text-content backdrop:bg-black/60"
      >
        <div className="min-h-full">
          <div className="flex h-14 items-center gap-2 px-4">
            <MenuButton label={t('nav.closeMenu')} onClick={closeDrawer} />
            <Brand />
          </div>
          <SideNav user={user} className="flex" />
        </div>
      </dialog>
    </div>
  );
}
