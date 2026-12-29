import { Link } from '@tanstack/react-router';

import { getRuntimeConfig } from '@/shared/config/runtime-config';

import logoUrl from './logo.png';

/** The logo and the name of the instance. The picture is a mask, so it takes the brand colour. */
export function Brand() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="size-8.5 flex-none bg-accent"
        style={{ mask: `url(${logoUrl}) center / contain no-repeat` }}
      />
      <span className="truncate text-lg font-bold tracking-tight">
        {getRuntimeConfig().instanceName}
      </span>
    </Link>
  );
}
