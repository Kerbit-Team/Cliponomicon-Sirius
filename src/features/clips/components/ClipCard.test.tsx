import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { t } from '@/shared/i18n';
import { makeVideo } from '@/test/mocks/videos';
import { renderAtHome } from '@/test/render';

import { toClip } from '../clip';
import { ClipCard } from './ClipCard';

const video = makeVideo({
  id: 'a',
  title: 'Salto de fe',
  source_created_at: '2026-11-08T12:00:00',
});

/** jsdom draws nothing, so nothing is ever cut: this says that an element does not fit. */
function cut(element: HTMLElement) {
  Object.defineProperty(element, 'scrollWidth', { value: 200 });
  Object.defineProperty(element, 'clientWidth', { value: 100 });
}

const openMenu = { name: t('clips.menu.open', { title: 'Salto de fe' }) };
const copyLink = { name: t('clips.menu.copyLink') };

describe('ClipCard', () => {
  it('says what the clip is and opens it', async () => {
    const { user, path } = renderAtHome(<ClipCard clip={toClip(video)} />);

    const link = await screen.findByRole('link', { name: 'Salto de fe' });
    expect(screen.getByText('@ada · 8 nov 2026')).toBeInTheDocument();

    await user.click(link);
    await waitFor(() => expect(path()).toBe('/clip/a'));
  });

  it('marks a clip only as what it is', async () => {
    renderAtHome(
      <>
        <ClipCard clip={toClip(makeVideo({ id: 'plain', title: 'Sin marcas' }))} />
        <ClipCard
          clip={toClip(makeVideo({ id: 'both', title: 'Con marcas', seen: true, edited: true }))}
        />
      </>,
    );

    const [plain, both] = await screen.findAllByRole('article');
    expect(within(plain!).queryByRole('img', { name: t('clips.marks.seen') })).toBeNull();
    expect(within(plain!).queryByRole('img', { name: t('clips.marks.edited') })).toBeNull();
    expect(within(both!).getByRole('img', { name: t('clips.marks.seen') })).toBeInTheDocument();
    expect(within(both!).getByRole('img', { name: t('clips.marks.edited') })).toBeInTheDocument();
  });

  it('says the name of a mark to whoever points at it, and still opens the clip', async () => {
    const { user, path } = renderAtHome(<ClipCard clip={toClip({ ...video, seen: true })} />);
    const mark = await screen.findByRole('img', { name: t('clips.marks.seen') });

    await user.hover(mark);
    expect(await screen.findByText(t('clips.marks.seen'))).toBeInTheDocument();

    // A real link, out of the way of the keyboard: the browser opens it in a tab if asked to.
    const link = screen.getByRole('link', { name: t('clips.marks.seen') });
    expect(link).toContainElement(mark);
    expect(link).toHaveAttribute('href', '/clip/a');
    expect(link).toHaveAttribute('tabindex', '-1');
    await user.click(mark);
    await waitFor(() => expect(path()).toBe('/clip/a'));
  });

  it('shows whole the texts that do not fit, and nothing when they all do', async () => {
    const category = { name: 'La crónica interminable', coverUrl: null };
    const { user } = renderAtHome(<ClipCard clip={{ ...toClip(video), category }} />);
    const link = await screen.findByRole('link', { name: 'Salto de fe' });

    await user.hover(link);
    expect(screen.getAllByText('La crónica interminable')).toHaveLength(1);
    await user.unhover(link);

    cut(screen.getByText('La crónica interminable'));
    await user.hover(link);
    await waitFor(() => expect(screen.getAllByText('La crónica interminable')).toHaveLength(2));
    expect(screen.getAllByText('Salto de fe')).toHaveLength(1);
  });

  it('says so when the thumbnail is missing or does not load', async () => {
    renderAtHome(
      <>
        <ClipCard clip={toClip({ ...video, thumbnail_url: null })} />
        <ClipCard clip={toClip(video)} />
      </>,
    );

    const [missing, broken] = await screen.findAllByRole('article');
    expect(within(missing!).getByText(t('clips.noThumbnail'))).toBeInTheDocument();
    expect(within(broken!).queryByText(t('clips.noThumbnail'))).toBeNull();

    fireEvent.error(within(broken!).getByRole('presentation'));
    expect(within(broken!).getByText(t('clips.noThumbnail'))).toBeInTheDocument();
  });

  it('copies the full address of the clip', async () => {
    const { user } = renderAtHome(<ClipCard clip={toClip(video)} />);

    await user.click(await screen.findByRole('button', openMenu));
    await user.click(await screen.findByRole('menuitem', copyLink));

    // It is said and it stays on show, in the place of the action.
    expect(await screen.findByRole('status')).toHaveTextContent(t('clips.menu.linkCopied'));
    expect(screen.getByRole('menuitem', { name: t('clips.menu.linkCopied') })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/clip/a`);
  });

  it('says so when the browser does not let it copy', async () => {
    const { user } = renderAtHome(<ClipCard clip={toClip(video)} />);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));

    await user.click(await screen.findByRole('button', openMenu));
    await user.click(await screen.findByRole('menuitem', copyLink));

    expect(await screen.findByRole('status')).toHaveTextContent(t('clips.menu.copyFailed'));
  });
});
