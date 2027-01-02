import { createFileRoute } from '@tanstack/react-router';

import { HomePage, prefetchHome } from '@/features/home';

export const Route = createFileRoute('/')({
  loader: ({ context }) => prefetchHome(context.queryClient),
  component: HomePage,
});
