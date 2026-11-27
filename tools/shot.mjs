// Saves full-page screenshots of one route of the production build at the three widths the UI
// checklist asks for. Runs inside the e2e container: `./run shot <route> [name]`.
import { spawn, spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

import { chromium } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
];
const ORIGIN = 'http://127.0.0.1:4173';
const OUT_DIR = 'test-results/shots';

const [route, givenName] = process.argv.slice(2);
if (!route || !route.startsWith('/')) {
  console.error('Uso: ./run shot <ruta> [nombre]   (la ruta empieza por /, p. ej. /clip/123)');
  process.exit(1);
}
const slug = route.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const name = givenName ?? (slug || 'home');

const build = spawnSync('pnpm', ['build'], { stdio: ['ignore', 'ignore', 'inherit'] });
if (build.status !== 0) {
  console.error('shot: la compilación falló');
  process.exit(1);
}

const server = spawn('pnpm', ['exec', 'vite', 'preview'], { stdio: 'ignore' });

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

let exitCode = 0;
let browser;
try {
  await waitForServer();
  await mkdir(OUT_DIR, { recursive: true });
  browser = await chromium.launch();
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport });
    await page.goto(`${ORIGIN}${route}`, { waitUntil: 'networkidle' });
    const path = `${OUT_DIR}/${name}-${viewport.width}.png`;
    await page.screenshot({ path, fullPage: true });
    await page.close();
    console.log(path);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
process.exit(exitCode);
