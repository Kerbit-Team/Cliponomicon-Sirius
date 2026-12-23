import { screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { t } from '@/shared/i18n';
import { makeVideo } from '@/test/mocks/videos';
import { renderAtHome } from '@/test/render';

import { toClip } from '../clip';
import { ClipCarousel } from './ClipCarousel';

const clips = ['Uno', 'Dos', 'Tres'].map((title) => toClip(makeVideo({ id: title, title })));

/** The only link of the carousel: the clip in the centre. */
const centre = (title: string) =>
  screen.findByRole('link', { name: t('clips.carousel.play', { title }) });

describe('ClipCarousel', () => {
  it('goes round in both directions', async () => {
    const { user } = renderAtHome(<ClipCarousel clips={clips} labelledBy="title" />);
    expect(await centre('Uno')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: t('clips.carousel.previous') }));
    expect(await centre('Tres')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: t('clips.carousel.next') }));
    expect(await centre('Uno')).toBeInTheDocument();
  });

  it('brings a clip to the centre from its dot or its picture, and only then opens it', async () => {
    const { user, path } = renderAtHome(<ClipCarousel clips={clips} labelledBy="title" />);
    await centre('Uno');

    await user.click(
      screen.getByRole('button', { name: t('clips.carousel.position', { position: 3, count: 3 }) }),
    );
    await centre('Tres');
    await user.click(
      screen.getByRole('button', { name: t('clips.carousel.bring', { title: 'Dos' }) }),
    );
    expect(path()).toBe('/');

    await user.click(await centre('Dos'));
    await waitFor(() => expect(path()).toBe('/clip/Dos'));
  });

  it('keeps the chosen clip when the list changes, and starts again if it is gone', async () => {
    function Refreshed() {
      const [shown, setShown] = useState(clips);
      return (
        <>
          <ClipCarousel clips={shown} labelledBy="title" />
          <button onClick={() => setShown([...clips].reverse())}>reverse</button>
          <button onClick={() => setShown(clips.slice(0, 1))}>only the first</button>
        </>
      );
    }
    const { user } = renderAtHome(<Refreshed />);
    await centre('Uno');
    await user.click(screen.getByRole('button', { name: t('clips.carousel.next') }));
    await centre('Dos');

    await user.click(screen.getByRole('button', { name: 'reverse' }));
    expect(await centre('Dos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'only the first' }));
    expect(await centre('Uno')).toBeInTheDocument();
    // Nowhere to go with a single clip.
    expect(screen.queryByRole('button', { name: t('clips.carousel.next') })).toBeNull();
  });
});
