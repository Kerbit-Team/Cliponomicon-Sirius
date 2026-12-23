import { createFileRoute } from '@tanstack/react-router';

import { dailyVideosQuery, recentVideosQuery } from '@/features/clips';
import { HomePage } from '@/features/home';

export const Route = createFileRoute('/')({
  // Not awaited: the page shows its outlines at once, and the requests are already on their way.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(dailyVideosQuery());
    void context.queryClient.prefetchQuery(recentVideosQuery());
  },
  component: HomePage,
});
