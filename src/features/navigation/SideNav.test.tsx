import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { t } from '@/shared/i18n';
import { renderAtHome } from '@/test/render';

import { BottomNav } from './BottomNav';
import { SideNav } from './SideNav';

const ada = { id: 'user-ada', username: 'ada' };

describe('SideNav', () => {
  it('marks the current page and goes to the ones that exist', async () => {
    const { user, path } = renderAtHome(<SideNav user={null} className="" />);

    const home = await screen.findByRole('link', { name: t('nav.items.home') });
    expect(home).toHaveAttribute('aria-current', 'page');
    const library = screen.getByRole('link', { name: t('nav.items.library') });
    expect(library).not.toHaveAttribute('aria-current');

    await user.click(library);
    await waitFor(() => expect(path()).toBe('/biblioteca'));
  });

  it('shows a page still to come as disabled, with nowhere to go', async () => {
    renderAtHome(<SideNav user={null} className="" />);

    const pending = await screen.findByRole('link', {
      name: new RegExp(t('nav.items.categories')),
    });
    expect(pending).toHaveAttribute('aria-disabled', 'true');
    expect(pending).not.toHaveAttribute('href');
  });

  it('has the group of the person with a session, and an invitation to sign in without one', async () => {
    renderAtHome(
      <>
        <div data-testid="in">
          <SideNav user={ada} className="" />
        </div>
        <div data-testid="out">
          <SideNav user={null} className="" />
        </div>
      </>,
    );

    const signedIn = await screen.findByTestId('in');
    expect(signedIn).toHaveTextContent(t('nav.items.favorites'));
    expect(signedIn).not.toHaveTextContent(t('nav.signInHint'));
    const signedOut = screen.getByTestId('out');
    expect(signedOut).not.toHaveTextContent(t('nav.items.favorites'));
    expect(signedOut).toHaveTextContent(t('nav.signInHint'));
  });
});

describe('BottomNav', () => {
  it('offers to upload only with a session', async () => {
    renderAtHome(
      <>
        <div data-testid="in">
          <BottomNav user={ada} />
        </div>
        <div data-testid="out">
          <BottomNav user={null} />
        </div>
      </>,
    );

    expect(await screen.findAllByRole('button', { name: t('nav.items.upload') })).toHaveLength(1);
    expect(screen.getByTestId('in')).toHaveTextContent(t('nav.items.you'));
    expect(screen.getByTestId('out')).toHaveTextContent(t('nav.items.signIn'));
  });
});
