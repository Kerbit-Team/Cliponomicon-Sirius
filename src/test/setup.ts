import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});

// The router restores the scroll on every navigation, and jsdom only knows how to complain.
window.scrollTo = () => undefined;

// jsdom has the <dialog> element but not its behaviour: opening, closing, and the buttons of a
// `<form method="dialog">`, which close it. What a real browser adds (Escape, focus) is for e2e.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};
document.addEventListener('submit', (event) => {
  if (event.target instanceof HTMLFormElement && event.target.method === 'dialog') {
    event.preventDefault();
    event.target.closest('dialog')?.close();
  }
});
