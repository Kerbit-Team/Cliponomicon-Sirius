import type { ReactNode } from 'react';
import { z } from 'zod';

import { useSession } from '@/features/auth';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { usePreference } from '@/shared/lib/use-preference';

import { BottomNav } from './BottomNav';
import { NavRail } from './NavRail';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';

const CONTENT_ID = 'content';
const FIXED_BESIDE_PAGE =
  'sticky top-topbar h-[calc(100dvh-var(--spacing-topbar))] overflow-y-auto';

const collapsedSchema = z.boolean();

/**
 * What surrounds every page. From 1280px, the full sidebar, which ☰ folds into the rail and the
 * browser remembers. From 768px, the rail, and ☰ opens the full menu over the page. Below, a bar
 * at the bottom. The width is decided in CSS alone.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const [isCollapsed, setIsCollapsed] = usePreference('nav-collapsed', false, collapsedSchema);

  return (
    <div className="min-h-dvh bg-canvas text-sm text-content">
      <a
        href={`#${CONTENT_ID}`}
        className="sr-only z-50 rounded-full bg-accent-strong px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('nav.skipToContent')}
      </a>
      <TopBar session={session} onToggleSidebar={() => setIsCollapsed(!isCollapsed)} />
      <div className="flex items-start">
        <SideNav
          session={session}
          className={cn(FIXED_BESIDE_PAGE, isCollapsed ? 'hidden' : 'max-xl:hidden')}
        />
        <NavRail
          session={session}
          className={cn(FIXED_BESIDE_PAGE, 'max-md:hidden', !isCollapsed && 'xl:hidden')}
        />
        <main id={CONTENT_ID} tabIndex={-1} className="min-w-0 flex-1 outline-none max-md:pb-22">
          {children}
        </main>
      </div>
      <BottomNav session={session} />
    </div>
  );
}
