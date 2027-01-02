import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Button, buttonVariants } from '@/shared/ui/button';

import type { NavItem } from '../nav-items';

interface NavButtonProps {
  item: NavItem;
  variant?: 'primary' | 'outline' | 'secondary';
  className?: string;
  /** What it shows. Its name is always the one of the destination. */
  children: ReactNode;
}

/** One destination drawn as a button. Like `NavEntry`, it is disabled until its page exists. */
export function NavButton({ item, variant = 'primary', className, children }: NavButtonProps) {
  const label = t(item.label);

  if (item.to === undefined) {
    return (
      <Button
        disabled
        variant={variant}
        title={t('nav.comingSoon')}
        aria-label={label}
        className={className}
      >
        {children}
      </Button>
    );
  }
  return (
    <Link to={item.to} aria-label={label} className={cn(buttonVariants({ variant }), className)}>
      {children}
    </Link>
  );
}
