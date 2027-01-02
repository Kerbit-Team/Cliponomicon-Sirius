import type { NavItem } from '../nav-items';
import { NavEntry } from './NavEntry';

/** Some destinations of the full sidebar, with the title they share. */
export function NavGroup({ title, items }: { title?: string; items: readonly NavItem[] }) {
  return (
    <div className="flex flex-col gap-0.5">
      {title !== undefined && <p className="mx-3 mb-1.5 text-card font-bold">{title}</p>}
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.label}>
            <NavEntry item={item} variant="row" />
          </li>
        ))}
      </ul>
    </div>
  );
}
