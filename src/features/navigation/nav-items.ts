import type { LinkProps } from '@tanstack/react-router';
import {
  CircleUserRound,
  Compass,
  Film,
  Gamepad2,
  Hash,
  House,
  LayoutGrid,
  Plus,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react';

import type { Session } from '@/features/auth';
import type { MessageKey } from '@/shared/i18n';

/**
 * Every destination of the navigation, once: every bar picks from here, whether it draws it as an
 * entry (`NavEntry`) or as a button (`NavButton`). One without `to` has no page yet and shows as
 * coming soon; giving it a `to` turns it on everywhere.
 */
export interface NavItem {
  label: Extract<MessageKey, `nav.items.${string}`>;
  icon: LucideIcon;
  to?: LinkProps['to'];
}

export const homeItem: NavItem = { label: 'nav.items.home', icon: House, to: '/' };
export const libraryItem: NavItem = {
  label: 'nav.items.library',
  icon: LayoutGrid,
  to: '/biblioteca',
};

/** Groups of the full sidebar, collapsed into one entry where there is no room for it. */
export const exploreItem: NavItem = { label: 'nav.items.explore', icon: Compass };
export const youItem: NavItem = { label: 'nav.items.you', icon: CircleUserRound };
export const signInItem: NavItem = { label: 'nav.items.signIn', icon: CircleUserRound };
export const uploadItem: NavItem = { label: 'nav.items.upload', icon: Plus };

export const exploreItems: readonly NavItem[] = [
  { label: 'nav.items.categories', icon: Gamepad2 },
  { label: 'nav.items.clippers', icon: Users },
  { label: 'nav.items.tags', icon: Hash },
];

export const youItems: readonly NavItem[] = [
  { label: 'nav.items.favorites', icon: Star },
  { label: 'nav.items.myClips', icon: Film },
];

/**
 * Where a bar without room for a group sends the person: to their things or to sign in. While the
 * session loads there is a token, so it is most likely somebody.
 */
export function personItem(session: Session): NavItem {
  return session.status === 'anonymous' ? signInItem : youItem;
}
