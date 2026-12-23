import { ChevronDown } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';

import { t } from '@/shared/i18n';

interface HomeSectionProps {
  /** Id of the heading, which names the section. */
  id: string;
  title: string;
  heading?: 'h1' | 'h2';
  /** Beside the title. */
  actions?: ReactNode;
  /** On a phone, an arrow folds the section to its first clip (`SectionGrid` does the hiding). */
  foldable?: boolean;
  children: ReactNode;
}

/** A row of the Home. On a phone its title stays under the top bar until the next one arrives. */
export function HomeSection(props: HomeSectionProps) {
  const { id, title, heading: Heading = 'h2', actions, foldable = false, children } = props;
  const [folded, setFolded] = useState(false);
  const section = useRef<HTMLElement>(null);

  function toggle() {
    // Folding from the middle of the section would leave the reader further down the page.
    if (!folded && (section.current?.getBoundingClientRect().top ?? 0) < 0) {
      section.current?.scrollIntoView({ block: 'start' });
    }
    setFolded(!folded);
  }

  return (
    <section
      ref={section}
      aria-labelledby={id}
      data-folded={folded || undefined}
      className="group/section scroll-mt-14 max-md:pb-7"
    >
      <div className="flex items-center gap-0.5 max-md:sticky max-md:top-14 max-md:z-30 max-md:h-13 max-md:bg-canvas max-md:pr-1 max-md:pl-4 md:mb-4 md:min-h-9 md:gap-3">
        <Heading
          id={id}
          className={`min-w-0 flex-1 truncate text-lg font-bold tracking-tight ${Heading === 'h1' ? 'md:text-2xl' : 'md:text-xl'}`}
        >
          {title}
        </Heading>
        {actions}
        {foldable && (
          <button
            type="button"
            aria-expanded={!folded}
            aria-label={t(folded ? 'home.section.expand' : 'home.section.collapse', {
              section: title,
            })}
            onClick={toggle}
            className="grid size-11 flex-none cursor-pointer place-items-center rounded-full md:hidden"
          >
            <ChevronDown
              aria-hidden
              className="size-5.5 rotate-180 transition-transform group-data-folded/section:rotate-0 motion-reduce:transition-none"
              strokeWidth={2.4}
            />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
