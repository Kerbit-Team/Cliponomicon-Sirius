import { createFileRoute } from '@tanstack/react-router';

import { ClipPage } from '@/features/clips';

export const Route = createFileRoute('/clip/$clipId')({
  component: ClipPage,
});
