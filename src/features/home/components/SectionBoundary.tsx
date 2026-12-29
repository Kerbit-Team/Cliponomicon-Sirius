import { CatchBoundary } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import type { HomeSectionProps } from '../sections';
import { BrokenSection } from './BrokenSection';

/** Keeps what goes wrong while a section is drawn inside that section. */
export function SectionBoundary(props: HomeSectionProps & { children: ReactNode }) {
  const { id, title, children } = props;
  return (
    <CatchBoundary
      getResetKey={() => id}
      errorComponent={({ reset }) => <BrokenSection id={id} title={title} reset={reset} />}
    >
      {children}
    </CatchBoundary>
  );
}
