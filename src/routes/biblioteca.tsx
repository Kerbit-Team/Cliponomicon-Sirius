import { createFileRoute } from '@tanstack/react-router';

import { LibraryPage } from '@/features/clips';

export const Route = createFileRoute('/biblioteca')({
  component: LibraryPage,
});
