import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';

import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';

/** In the place of a page that broke while it was being drawn. The bars around it stay. */
export function ErrorPage({ reset }: ErrorComponentProps) {
  const router = useRouter();

  async function retry() {
    await router.invalidate();
    reset();
  }

  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-24 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{t('errors.unexpected.title')}</h1>
      <p className="text-content-muted">{t('errors.unexpected.body')}</p>
      <Button onClick={() => void retry()} className="mt-2">
        {t('errors.unexpected.retry')}
      </Button>
      <Link to="/" className="font-medium text-accent-text hover:underline">
        {t('errors.unexpected.backHome')}
      </Link>
    </div>
  );
}
