// Saves full-page screenshots of one route at the three widths the UI checklist asks for. Runs
// inside the e2e container: `./run shot <route> [name] [--mock session|anonymous]`. By default it
// shows the production build with no backend; with --mock, the development server and its example
// data.
import { spawn, spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { chromium } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
];
const ORIGIN = 'http://127.0.0.1:4173';
const OUT_DIR = 'test-results/shots';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { mock: { type: 'string' } },
});
const [route, givenName] = positionals;
const { mock } = values;
if (!route || !route.startsWith('/') || ![undefined, 'session', 'anonymous'].includes(mock)) {
  console.error('Uso: ./run shot <ruta> [nombre] [--mock session|anonymous]');
  console.error('La ruta empieza por /, p. ej. /clip/123');
  process.exit(1);
}
const slug = route.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const name = givenName ?? (slug || 'home');

const prepare = spawnSync('pnpm', [mock ? 'generate' : 'build'], {
  stdio: ['ignore', 'ignore', 'inherit'],
});
if (prepare.status !== 0) {
  console.error('shot: la compilación falló');
  process.exit(1);
}

const server = spawn(
  'pnpm',
  ['exec', 'vite', ...(mock ? ['--host', '127.0.0.1', '--port', '4173'] : ['preview'])],
  { stdio: 'ignore', env: { ...process.env, SIRIUS_MOCK_API: mock ?? '' } },
);

async function waitForServer() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(ORIGIN);
      if (response.ok) {
        return;
      }
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`shot: el servidor no respondió en ${ORIGIN}`);
}

// Pictures below the fold load when they come near, so the page is walked before the shot.
async function loadWholePage(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
}

let exitCode = 0;
let browser;
try {
  await waitForServer();
  await mkdir(OUT_DIR, { recursive: true });
  browser = await chromium.launch();
  const shoot = async (viewport) => {
    const page = await browser.newPage({ viewport });
    await page.goto(`${ORIGIN}${route}`, { waitUntil: 'networkidle' });
    await loadWholePage(page);
    const path = `${OUT_DIR}/${name}-${viewport.width}.png`;
    await page.screenshot({ path, fullPage: true });
    await page.close();
    console.log(path);
  };
  await Promise.all(VIEWPORTS.map(shoot));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
process.exit(exitCode);
