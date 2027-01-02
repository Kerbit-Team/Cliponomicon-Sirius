import { useRef, type ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

import type { HomeSectionProps } from '../sections';
import { FoldButton } from './FoldButton';

/** Whether the section is folded, which its content has to follow. */
export interface Fold {
  isFolded: boolean;
  onChange: (isFolded: boolean) => void;
}

interface HomeSectionFrameProps extends HomeSectionProps {
  /** With a bigger title, for the section that opens the page. */
  isLead?: boolean;
  /** Beside the title. */
  actions?: ReactNode;
  /** On a phone, an arrow folds the section. Without it there is no arrow. */
  fold?: Fold | undefined;
  children: ReactNode;
}

/** A row of the Home. On a phone its title stays under the top bar until the next one arrives. */
export function HomeSection(props: HomeSectionFrameProps) {
  const { id, title, isLead = false, actions, fold, children } = props;
  const section = useRef<HTMLElement>(null);

  function onFold(isFolded: boolean) {
    // Folding from the middle of the section would leave the reader further down the page.
    if (isFolded && (section.current?.getBoundingClientRect().top ?? 0) < 0) {
      section.current?.scrollIntoView({ block: 'start' });
    }
    fold?.onChange(isFolded);
  }

  return (
    <section ref={section} aria-labelledby={id} className="scroll-mt-topbar max-md:pb-7">
      <div className="flex items-center gap-0.5 max-md:sticky max-md:top-topbar max-md:z-30 max-md:h-13 max-md:bg-canvas max-md:pr-1 max-md:pl-4 md:mb-4 md:min-h-9 md:gap-3">
        <h2
          id={id}
          className={cn(
            'min-w-0 flex-1 truncate text-lg font-bold tracking-tight',
            isLead ? 'md:text-2xl' : 'md:text-xl',
          )}
        >
          {title}
        </h2>
        {actions}
        {fold && <FoldButton section={title} isFolded={fold.isFolded} onChange={onFold} />}
      </div>
      {children}
    </section>
  );
}
