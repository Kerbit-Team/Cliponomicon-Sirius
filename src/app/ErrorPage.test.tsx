import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { t } from '@/shared/i18n';

import { ErrorPage } from './ErrorPage';

it('takes the place of a page that breaks, keeps what surrounds it, and can try again', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  let isBroken = true;

  function Page() {
    if (isBroken) {
      throw new RangeError('Invalid time value');
    }
    return <p>the page</p>;
  }

  const root = createRootRoute({
    component: () => (
      <>
        <nav>the menu</nav>
        <Outlet />
      </>
    ),
  });
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/', component: Page }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
    defaultErrorComponent: ErrorPage,
  });
  render(<RouterProvider router={router} />);

  expect(await screen.findByRole('alert')).toHaveTextContent(t('errors.unexpected.title'));
  expect(screen.queryByText(/Invalid time value/)).toBeNull();
  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: t('errors.unexpected.backHome') })).toBeInTheDocument();

  isBroken = false;
  await userEvent.click(screen.getByRole('button', { name: t('errors.unexpected.retry') }));
  expect(await screen.findByText('the page')).toBeInTheDocument();
});
