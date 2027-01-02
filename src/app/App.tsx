import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';

import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { TooltipProvider } from '@/shared/ui/tooltip';

/** Composition root: every app-wide provider is mounted here and nowhere else. */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
