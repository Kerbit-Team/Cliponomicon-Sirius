import { useState, type MouseEvent } from 'react';

import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { Sheet, SheetClose, SheetContent, SheetTrigger } from '@/shared/ui/sheet';

import { Brand } from './Brand';
import { MenuButton } from './MenuButton';
import { SideNav } from './SideNav';

/** ☰ where the full menu does not fit: it opens it over the page. */
export function MenuDrawer({ session, className }: { session: Session; className: string }) {
  const [isOpen, setIsOpen] = useState(false);

  /** Following any link of the menu closes it. */
  function onContentClick({ target }: MouseEvent) {
    if (target instanceof Element && target.closest('a')) {
      setIsOpen(false);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<MenuButton aria-label={t('nav.openMenu')} className={className} />} />
      <SheetContent aria-label={t('nav.label')} onClick={onContentClick}>
        <div className="flex h-topbar items-center gap-2 px-4">
          <SheetClose render={<MenuButton aria-label={t('nav.closeMenu')} />} />
          <Brand />
        </div>
        <SideNav session={session} />
      </SheetContent>
    </Sheet>
  );
}
