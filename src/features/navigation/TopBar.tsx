import { Link } from '@tanstack/react-router';
import { Bell, CircleUserRound, Menu, Plus, Search } from 'lucide-react';

import type { SessionUser } from '@/features/auth';
import { getRuntimeConfig } from '@/shared/config/runtime-config';
import { t } from '@/shared/i18n';

import logoUrl from './logo.png';

const ICON_BUTTON = 'grid size-10 flex-none place-items-center rounded-full';
const PENDING = 'cursor-not-allowed opacity-60';

export function Brand() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2">
      <img src={logoUrl} alt="" width={34} height={34} className="flex-none" />
      <span className="truncate text-lg font-bold tracking-tight">
        {getRuntimeConfig().instanceName}
      </span>
    </Link>
  );
}

export function MenuButton(props: { label: string; className?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={props.onClick}
      className={`${ICON_BUTTON} cursor-pointer hover:bg-surface-raised ${props.className ?? ''}`}
    >
      <Menu aria-hidden className="size-5.5" />
    </button>
  );
}

interface TopBarProps {
  user: SessionUser | null;
  onToggleSidebar: () => void;
  onOpenDrawer: () => void;
}

/**
 * Seam: search waits for the library, and upload, notifications, account and sign-in for their
 * features. They are drawn disabled so the bar already has its final shape.
 */
export function TopBar({ user, onToggleSidebar, onOpenDrawer }: TopBarProps) {
  const soon = t('nav.comingSoon');

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b border-surface-raised bg-canvas pr-1 pl-3 md:gap-4 md:px-4">
      <div className="flex min-w-0 items-center gap-2 max-md:flex-1">
        {/* One button per behaviour, so the width decides in CSS and nothing measures the window. */}
        <MenuButton
          label={t('nav.openMenu')}
          onClick={onOpenDrawer}
          className="max-md:hidden xl:hidden"
        />
        <MenuButton
          label={t('nav.toggleMenu')}
          onClick={onToggleSidebar}
          className="max-xl:hidden"
        />
        <Brand />
      </div>

      <form
        role="search"
        className="flex min-w-0 flex-1 justify-center max-md:hidden"
        onSubmit={(event) => event.preventDefault()}
      >
        <label
          title={soon}
          className={`flex h-10 max-w-150 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-content-muted ${PENDING}`}
        >
          <Search aria-hidden className="size-4.5 flex-none" />
          <input
            type="search"
            disabled
            aria-label={t('nav.search.label')}
            placeholder={t('nav.search.placeholder')}
            className="min-w-0 flex-1 cursor-not-allowed bg-transparent text-card"
          />
        </label>
      </form>
      <button
        type="button"
        disabled
        title={soon}
        aria-label={t('nav.search.label')}
        className={`${ICON_BUTTON} ${PENDING} md:hidden`}
      >
        <Search aria-hidden className="size-5.5" />
      </button>

      {user ? (
        <div className="flex flex-none items-center gap-1.5">
          <button
            type="button"
            disabled
            title={soon}
            className={`flex h-9 items-center gap-1.5 rounded-full bg-surface-raised pr-4 pl-3 font-semibold max-md:hidden ${PENDING}`}
          >
            <Plus aria-hidden className="size-4.5" strokeWidth={2.2} />
            {t('nav.items.upload')}
          </button>
          <button
            type="button"
            disabled
            title={soon}
            aria-label={t('nav.notifications')}
            className={`${ICON_BUTTON} ${PENDING}`}
          >
            <Bell aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            disabled
            title={soon}
            aria-label={t('nav.account', { username: user.username })}
            className="grid size-8.5 cursor-not-allowed place-items-center rounded-full bg-accent-strong text-card font-bold uppercase max-md:hidden"
          >
            {user.username.charAt(0)}
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled
          title={soon}
          className={`flex h-9 flex-none items-center gap-2 rounded-full border border-line pr-4 pl-3 font-semibold text-accent-text max-md:hidden ${PENDING}`}
        >
          <CircleUserRound aria-hidden className="size-4.5" />
          {t('nav.items.signIn')}
        </button>
      )}
    </header>
  );
}
