/**
 * The columns of a section: 1, 2, 4 or 8, which all divide `CLIPS_PER_SECTION`, so no row is left
 * half full. They depend on the container and not on the window, so the sidebar counts.
 */
export const GRID =
  'grid grid-cols-1 gap-x-4 gap-y-5 md:gap-y-8 @clips-2:grid-cols-2 @clips-4:grid-cols-4 @clips-8:grid-cols-8';
