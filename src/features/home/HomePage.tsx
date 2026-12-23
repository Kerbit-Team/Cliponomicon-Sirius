import { DailySection } from './components/DailySection';
import { LibraryLink } from './components/LibraryLink';
import { RecentSection } from './components/RecentSection';
import { RecommendedSection } from './components/RecommendedSection';

export function HomePage() {
  return (
    <div className="flex flex-col md:gap-11 md:px-8 md:pt-5 md:pb-14">
      <DailySection />
      <RecommendedSection />
      <RecentSection />
      <LibraryLink />
    </div>
  );
}
