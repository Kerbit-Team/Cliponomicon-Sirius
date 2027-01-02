import { setupServer } from 'msw/node';

/** The network of a test. Each test gives it handlers with `server.use(...createHandlers())`. */
export const server = setupServer();
