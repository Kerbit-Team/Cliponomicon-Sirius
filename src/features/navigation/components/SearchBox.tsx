import { Search } from 'lucide-react';

import { t } from '@/shared/i18n';

/** Seam: search waits for the library. */
export function SearchBox({ className }: { className: string }) {
  return (
    <form role="search" className={className} onSubmit={(event) => event.preventDefault()}>
      <label
        title={t('nav.comingSoon')}
        className="flex h-10 max-w-150 min-w-0 flex-1 cursor-not-allowed items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-content-muted opacity-60"
      >
        <Search aria-hidden className="size-4.5 flex-none" />
        <input
          type="search"
          disabled
          aria-label={t('nav.search.label')}
          placeholder={t('nav.search.placeholder')}
          className="min-w-0 flex-1 cursor-not-allowed bg-transparent text-card"
        />
      </label>
    </form>
  );
}
