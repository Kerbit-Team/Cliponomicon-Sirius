import type { QueryKey } from '@tanstack/react-query';
import { CatchBoundary } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import type { HomeSectionProps } from '../sections';
import { BrokenSection } from './BrokenSection';

interface SectionBoundaryProps extends HomeSectionProps {
  /** The data of the section. */
  queryKey: QueryKey;
  children: ReactNode;
}

/** Keeps what goes wrong while a section is drawn inside that section. */
export function SectionBoundary({ id, title, queryKey, children }: SectionBoundaryProps) {
  return (
    <CatchBoundary
      getResetKey={() => id}
      errorComponent={({ reset }) => (
        <BrokenSection id={id} title={title} queryKey={queryKey} reset={reset} />
      )}
    >
      {children}
    </CatchBoundary>
  );
}
