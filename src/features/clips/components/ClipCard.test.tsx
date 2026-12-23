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

// jsdom cannot open a popover, so it takes what is inside the ⋮ menu for hidden.
const copyButton = () =>
  screen.findByRole('button', { name: t('clips.menu.copyLink'), hidden: true });
const copyResult = () => screen.findByRole('status', { hidden: true });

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

  it('says so when the thumbnail is missing or does not load', async () => {
    renderAtHome(
      <>
        <ClipCard clip={toClip({ ...video, thumbnail_url: null })} />
        <ClipCard clip={toClip(video)} />
      </>,
    );

    const [missing, broken] = await screen.findAllByRole('article');
    expect(within(missing!).getByText(t('clips.card.noThumbnail'))).toBeInTheDocument();
    expect(within(broken!).queryByText(t('clips.card.noThumbnail'))).toBeNull();

    fireEvent.error(within(broken!).getByRole('presentation'));
    expect(within(broken!).getByText(t('clips.card.noThumbnail'))).toBeInTheDocument();
  });

  it('copies the full address of the clip', async () => {
    const { user } = renderAtHome(<ClipCard clip={toClip(video)} />);

    await user.click(await copyButton());

    expect(await copyResult()).toHaveTextContent(t('clips.menu.linkCopied'));
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/clip/a`);
  });

  it('says so when the browser does not let it copy', async () => {
    const { user } = renderAtHome(<ClipCard clip={toClip(video)} />);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));

    await user.click(await copyButton());

    expect(await copyResult()).toHaveTextContent(t('clips.menu.copyFailed'));
  });
});
