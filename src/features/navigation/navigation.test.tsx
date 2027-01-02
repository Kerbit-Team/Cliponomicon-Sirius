import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Session } from '@/features/auth';
import { t } from '@/shared/i18n';
import { renderAtHome } from '@/test/render';

import { AccountActions } from './components/AccountActions';
import { BottomNav } from './components/BottomNav';
import { NavButton } from './components/NavButton';
import { NavRail } from './components/NavRail';
import { SideNav } from './components/SideNav';
import { signInItem } from './nav-items';

const anonymous: Session = { status: 'anonymous' };
const loading: Session = { status: 'loading' };
const unknown: Session = { status: 'unknown' };
const ada: Session = { status: 'signed-in', user: { id: 'user-ada', username: 'ada' } };

const you = t('nav.items.you');
const signIn = t('nav.items.signIn');
const upload = t('nav.items.upload');

describe('SideNav', () => {
  it('marks the current page and goes to the ones that exist', async () => {
    const { user, path } = renderAtHome(<SideNav session={anonymous} />);

    const home = await screen.findByRole('link', { name: t('nav.items.home') });
    expect(home).toHaveAttribute('aria-current', 'page');
    const library = screen.getByRole('link', { name: t('nav.items.library') });
    expect(library).not.toHaveAttribute('aria-current');

    await user.click(library);
    await waitFor(() => expect(path()).toBe('/biblioteca'));
  });

  it('shows a page still to come as disabled, with nowhere to go', async () => {
    renderAtHome(<SideNav session={anonymous} />);

    const pending = await screen.findByRole('link', {
      name: new RegExp(t('nav.items.categories')),
    });
    expect(pending).toHaveAttribute('aria-disabled', 'true');
    expect(pending).not.toHaveAttribute('href');
  });

  it('has the group of the person, or an invitation to sign in', async () => {
    renderAtHome(
      <>
        <section aria-label="in">
          <SideNav session={ada} />
        </section>
        <section aria-label="out">
          <SideNav session={anonymous} />
        </section>
      </>,
    );

    const signedIn = await screen.findByRole('region', { name: 'in' });
    expect(signedIn).toHaveTextContent(t('nav.items.favorites'));
    expect(signedIn).not.toHaveTextContent(t('nav.signInHint'));
    const signedOut = screen.getByRole('region', { name: 'out' });
    expect(signedOut).not.toHaveTextContent(t('nav.items.favorites'));
    expect(within(signedOut).getByRole('button', { name: signIn })).toBeDisabled();
  });
});

describe('the bars without room for a group', () => {
  it.each([
    ['NavRail', (session: Session) => <NavRail session={session} className="" />],
    ['BottomNav', (session: Session) => <BottomNav session={session} />],
  ])('%s offers to sign in only when there is nobody', async (_name, bar) => {
    renderAtHome(
      <>
        <section aria-label="in">{bar(ada)}</section>
        <section aria-label="loading">{bar(loading)}</section>
        <section aria-label="unknown">{bar(unknown)}</section>
        <section aria-label="out">{bar(anonymous)}</section>
      </>,
    );

    const signedIn = await screen.findByRole('region', { name: 'in' });
    expect(signedIn).toHaveTextContent(you);
    expect(signedIn).not.toHaveTextContent(signIn);
    // Whoever has a session does not see «sign in» while the page loads, nor if that fails.
    expect(screen.getByRole('region', { name: 'loading' })).not.toHaveTextContent(signIn);
    expect(screen.getByRole('region', { name: 'unknown' })).not.toHaveTextContent(signIn);
    const signedOut = screen.getByRole('region', { name: 'out' });
    expect(signedOut).toHaveTextContent(signIn);
    expect(signedOut).not.toHaveTextContent(you);
  });

  it('the bottom one offers to upload only with a session', async () => {
    renderAtHome(
      <>
        <BottomNav session={ada} />
        <BottomNav session={anonymous} />
      </>,
    );
    expect(await screen.findAllByRole('button', { name: upload })).toHaveLength(1);
  });
});

describe('AccountActions', () => {
  const account = { name: t('nav.account', { username: 'ada' }) };

  it('waits to know who it is before offering to sign in or an account', () => {
    const { rerender } = render(<AccountActions session={loading} />);
    expect(screen.queryByRole('button', { name: signIn })).toBeNull();
    expect(screen.queryByRole('button', account)).toBeNull();

    rerender(<AccountActions session={ada} />);
    expect(screen.getByRole('button', account)).toBeInTheDocument();

    rerender(<AccountActions session={anonymous} />);
    expect(screen.getByRole('button', { name: signIn })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: upload })).toBeNull();
  });

  it('has an account without a name when the backend could not say whose it is', () => {
    render(<AccountActions session={unknown} />);
    expect(screen.getByRole('button', { name: you })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: upload })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: signIn })).toBeNull();
  });
});

describe('NavButton', () => {
  it('turns on when its destination has a page', async () => {
    const { user, path } = renderAtHome(
      <NavButton item={{ ...signInItem, to: '/biblioteca' }}>{signIn}</NavButton>,
    );

    await user.click(await screen.findByRole('link', { name: signIn }));
    await waitFor(() => expect(path()).toBe('/biblioteca'));
  });
});
