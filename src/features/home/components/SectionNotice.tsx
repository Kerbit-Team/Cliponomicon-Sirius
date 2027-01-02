import type { ReactNode } from 'react';

/** A message in the place of the clips. */
export function SectionNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-surface px-6 py-5 max-md:mx-4">
      {children}
    </div>
  );
}
