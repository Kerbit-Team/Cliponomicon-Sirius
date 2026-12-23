import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import '@/shared/styles/app.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Missing #root element in index.html');
}

// `DEV` is false in a build, so the example data and MSW never reach production.
if (import.meta.env.DEV && import.meta.env.SIRIUS_MOCK_API) {
  const { startMockApi } = await import('@/test/mocks/browser');
  await startMockApi(import.meta.env.SIRIUS_MOCK_API);
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
