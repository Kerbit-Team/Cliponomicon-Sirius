import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { getRuntimeConfig } from '@/shared/config/runtime-config';
import { logError } from '@/shared/lib/log';
import '@/shared/styles/app.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Missing #root element in index.html');
}

// The whole palette of app.css is worked out from this colour.
document.documentElement.style.setProperty('--brand', getRuntimeConfig().accentColor);

// `DEV` is false in a build, so the example data and MSW never reach production.
if (import.meta.env.DEV && import.meta.env.SIRIUS_MOCK_API) {
  const { startMockApi } = await import('@/test/mocks/browser');
  await startMockApi(import.meta.env.SIRIUS_MOCK_API);
}

createRoot(container, {
  // Every error a boundary catches, whichever it is, passes through here once.
  onCaughtError: (error, { componentStack }) =>
    logError(`render${componentStack?.split('\n', 2).join(' ') ?? ''}`, error),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
