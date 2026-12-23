import { Link } from '@tanstack/react-router';
import { Construction } from 'lucide-react';

import { t } from '@/shared/i18n';

/** Stands in for a page whose address is final and whose content is not built. */
export function UnderConstruction({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-24 text-center">
      <Construction aria-hidden className="size-8 text-accent-icon" />
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-content-muted">{t('underConstruction.body')}</p>
      <Link to="/" className="font-medium text-accent-text hover:underline">
        {t('underConstruction.backHome')}
      </Link>
    </div>
  );
}
