import { defineConfig } from 'orval';

// The contract is the `openapi.json` snapshot in the repo root, so every machine and the image
// build generate the same client. `pnpm api:pull` refreshes the snapshot from a running backend.
export default defineConfig({
  sirius: {
    input: {
      target: './openapi.json',
    },
    output: {
      mode: 'tags-split',
      target: 'src/shared/api/generated',
      schemas: 'src/shared/api/generated/model',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      override: {
        mutator: {
          path: 'src/shared/api/http.ts',
          name: 'http',
        },
        fetch: {
          // http() resolves to the response body, not to a { data, status, headers } wrapper.
          includeHttpResponseReturnType: false,
        },
      },
    },
  },
});
