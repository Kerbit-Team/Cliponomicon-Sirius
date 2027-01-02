import { Search } from 'lucide-react';

import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';

import { AccountActions } from './AccountActions';
import { Brand } from './Brand';
import { MenuButton } from './MenuButton';
import { MenuDrawer } from './MenuDrawer';
import { SearchBox } from './SearchBox';

/** What is always on top of every page. */
export function TopBar(props: { session: Session; onToggleSidebar: () => void }) {
  const { session, onToggleSidebar } = props;

  return (
    <header className="sticky top-0 z-40 flex h-topbar items-center gap-1 border-b border-surface-raised bg-canvas pr-1 pl-3 md:gap-4 md:px-4">
      <div className="flex min-w-0 items-center gap-2 max-md:flex-1">
        {/* One ☰ per thing it does: the width decides in CSS, and nothing measures the window. */}
        <MenuDrawer session={session} className="max-md:hidden xl:hidden" />
        <MenuButton
          aria-label={t('nav.toggleMenu')}
          onClick={onToggleSidebar}
          className="max-xl:hidden"
        />
        <Brand />
      </div>

      <SearchBox className="flex min-w-0 flex-1 justify-center max-md:hidden" />
      <Button
        disabled
        variant="ghost"
        size="icon"
        title={t('nav.comingSoon')}
        aria-label={t('nav.search.label')}
        className="md:hidden"
      >
        <Search aria-hidden className="size-5.5" />
      </Button>

      <AccountActions session={session} />
    </header>
  );
}
