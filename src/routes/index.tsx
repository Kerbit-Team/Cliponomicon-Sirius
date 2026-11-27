import { createFileRoute } from '@tanstack/react-router';

import { getRuntimeConfig } from '@/shared/config/runtime-config';
import { t } from '@/shared/i18n';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  const { instanceName } = getRuntimeConfig();

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-2 p-6">
      <h1 className="text-2xl font-semibold">{t('home.title', { instance: instanceName })}</h1>
      <p className="text-content-muted">{t('home.empty')}</p>
    </main>
  );
}
