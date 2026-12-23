import { createFileRoute } from '@tanstack/react-router';

import { recentVideosQuery } from '@/features/clips';
import { HomePage } from '@/features/home';

export const Route = createFileRoute('/')({
  // Not awaited: the page shows its outlines at once, and the request is already on its way.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(recentVideosQuery());
  },
  component: HomePage,
});
