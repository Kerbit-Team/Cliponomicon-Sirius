import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});

// The router restores the scroll on every navigation, and jsdom only knows how to complain.
window.scrollTo = () => undefined;
