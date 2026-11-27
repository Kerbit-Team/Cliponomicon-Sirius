// Refreshes the `openapi.json` snapshot in the repo root from a running backend.
// Usage: SIRIUS_OPENAPI_URL=https://host/api/openapi.json pnpm api:pull
import { writeFile } from 'node:fs/promises';

const url = process.env.SIRIUS_OPENAPI_URL;
if (!url) {
  console.error('api:pull: set SIRIUS_OPENAPI_URL to the URL of the backend /openapi.json');
  process.exit(1);
}

// Keys are sorted so that the diff of a refresh shows contract changes, not reordering.
function sortKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }
  return value;
}

const response = await fetch(url, { headers: { Accept: 'application/json' } });
if (!response.ok) {
  console.error(`api:pull: ${url} answered HTTP ${response.status}`);
  process.exit(1);
}
const schema = await response.json();
if (typeof schema?.openapi !== 'string' || typeof schema?.paths !== 'object') {
  console.error(`api:pull: ${url} did not return an OpenAPI document`);
  process.exit(1);
}

await writeFile('openapi.json', `${JSON.stringify(sortKeys(schema), null, 2)}\n`);
console.log(`api:pull: wrote openapi.json (${Object.keys(schema.paths).length} paths) from ${url}`);
