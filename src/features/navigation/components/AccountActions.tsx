import { Bell } from 'lucide-react';

import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';

import { signInItem, uploadItem, youItem } from '../nav-items';
import { NavButton } from './NavButton';

/**
 * What the end of the top bar offers, which depends on who is there. On a phone, uploading and the
 * account are in the bottom bar.
 *
 * Seam: notifications and the menu of the account are drawn disabled until they exist.
 */
export function AccountActions({ session }: { session: Session }) {
  if (session.status === 'anonymous') {
    return (
      <NavButton
        item={signInItem}
        variant="outline"
        className="pr-4 pl-3 text-accent-text max-md:hidden"
      >
        <signInItem.icon aria-hidden className="size-4.5" />
        {t(signInItem.label)}
      </NavButton>
    );
  }
  return (
    <div className="flex flex-none items-center gap-1.5">
      <NavButton item={uploadItem} variant="secondary" className="gap-1.5 pr-4 pl-3 max-md:hidden">
        <uploadItem.icon aria-hidden className="size-4.5" strokeWidth={2.2} />
        {t(uploadItem.label)}
      </NavButton>
      <Button
        disabled
        variant="ghost"
        size="icon"
        title={t('nav.comingSoon')}
        aria-label={t('nav.notifications')}
      >
        <Bell aria-hidden className="size-5" />
      </Button>
      {session.status === 'loading' && (
        <span
          aria-hidden
          className="size-8.5 animate-pulse rounded-full bg-surface-raised motion-reduce:animate-none max-md:hidden"
        />
      )}
      {session.status === 'unknown' && (
        <Button
          disabled
          variant="ghost"
          size="icon"
          title={t('nav.comingSoon')}
          aria-label={t(youItem.label)}
          className="max-md:hidden"
        >
          <youItem.icon aria-hidden className="size-5" />
        </Button>
      )}
      {session.status === 'signed-in' && (
        <Button
          disabled
          title={t('nav.comingSoon')}
          aria-label={t('nav.account', { username: session.user.username })}
          className="size-8.5 px-0 text-card font-bold uppercase data-disabled:opacity-100 max-md:hidden"
        >
          {session.user.username.charAt(0)}
        </Button>
      )}
    </div>
  );
}
