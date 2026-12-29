import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { onPersonChange } from '@/features/auth';
import { ApiError } from '@/shared/api/http';
import { logError } from '@/shared/lib/log';

const MAX_RETRIES = 2;

/** A 4xx answer will not change on a retry; only network and server failures are retried. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < MAX_RETRIES;
}

/**
 * The cache of server data, with what every request of the app shares: when to retry, and that a
 * failure is logged here, once, and not in each screen that shows it.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => logError(`query ${JSON.stringify(query.queryKey)}`, error),
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, { options }) =>
        logError(`mutation ${JSON.stringify(options.mutationKey ?? null)}`, error),
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/** What one person was allowed to see never reaches the next one. Returns how to stop. */
export function forgetDataOnPersonChange(client: QueryClient): () => void {
  return onPersonChange(() => void client.resetQueries());
}

export const queryClient = createQueryClient();
forgetDataOnPersonChange(queryClient);
