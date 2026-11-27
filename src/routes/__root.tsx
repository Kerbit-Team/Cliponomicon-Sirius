import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router';

import { t } from '@/shared/i18n';

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <div className="min-h-dvh bg-canvas text-content">
      <Outlet />
    </div>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-4 p-6">
      <h1 className="text-2xl font-semibold">{t('errors.notFound.title')}</h1>
      <Link to="/" className="text-accent underline">
        {t('errors.notFound.backHome')}
      </Link>
    </main>
  );
}
