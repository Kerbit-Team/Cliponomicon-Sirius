import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { msw } from 'msw/vite';
import { defineConfig } from 'vitest/config';

// Root URL of the backend the dev server forwards `/api/*` to (the `/api` prefix is removed).
const apiProxyTarget = process.env.SIRIUS_API_PROXY_TARGET ?? 'http://host.docker.internal:8000';

export default defineConfig({
  // The router plugin reads tsr.config.json and must come before the React plugin.
  // msw() only serves its worker script in development: nothing in a build imports it.
  plugins: [tanstackRouter(), react(), tailwindcss(), msw()],
  // SIRIUS_MOCK_API turns the example data on in development (src/test/mocks/browser.ts).
  envPrefix: ['VITE_', 'SIRIUS_MOCK_'],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
