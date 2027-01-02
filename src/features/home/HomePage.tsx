import { t } from '@/shared/i18n';

import { LibraryLink } from './components/LibraryLink';
import { SectionBoundary } from './components/SectionBoundary';
import { HOME_SECTIONS } from './sections';

export function HomePage() {
  return (
    <div className="flex flex-col md:gap-11 md:px-8 md:pt-5 md:pb-14">
      <h1 className="sr-only">{t('home.title')}</h1>
      {HOME_SECTIONS.map(({ id, title, Section, queryKey }) => (
        <SectionBoundary key={id} id={id} title={t(title)} queryKey={queryKey}>
          <Section id={id} title={t(title)} />
        </SectionBoundary>
      ))}
      <LibraryLink />
    </div>
  );
}
