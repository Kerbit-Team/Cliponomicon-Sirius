import { Link } from '@tanstack/react-router';

import { t } from '@/shared/i18n';

import type { NavItem } from '../nav-items';

const VARIANTS = {
  /** Icon and text side by side, in the full sidebar. */
  row: {
    box: 'h-10 gap-4 rounded-lg px-3',
    icon: 'size-5',
  },
  /** Icon over text, in the rail. */
  rail: {
    box: 'w-full flex-col justify-center gap-1.5 rounded-lg py-3 text-center text-tab',
    icon: 'size-5.5',
  },
  /** The same in the bottom bar, where only the icon marks the current page. */
  bar: {
    box: 'size-full flex-col justify-center gap-1 bg-transparent! text-tab',
    icon: 'size-5.5',
  },
} as const;

interface NavEntryProps {
  item: NavItem;
  variant: keyof typeof VARIANTS;
}

/** One destination. The router marks the current one with `aria-current` and `data-status`. */
export function NavEntry({ item, variant }: NavEntryProps) {
  const { box, icon } = VARIANTS[variant];
  const Icon = item.icon;
  const label = t(item.label);

  if (item.to === undefined) {
    return (
      <span
        role="link"
        aria-disabled
        title={t('nav.comingSoon')}
        className={`flex cursor-not-allowed items-center text-content-muted ${box}`}
      >
        <Icon aria-hidden className={`flex-none opacity-60 ${icon}`} />
        <span className="opacity-80">{label}</span>
        {variant === 'row' && (
          <span className="ml-auto text-tab text-content-muted">{t('nav.comingSoonTag')}</span>
        )}
      </span>
    );
  }
  return (
    <Link
      to={item.to}
      activeOptions={{ exact: item.to === '/' }}
      className={`group flex items-center hover:bg-surface-raised data-[status=active]:bg-surface-raised data-[status=active]:font-semibold ${box}`}
    >
      <Icon
        aria-hidden
        className={`flex-none group-data-[status=active]:text-accent-icon ${icon}`}
      />
      {label}
    </Link>
  );
}
