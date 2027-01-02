import { describe, expect, it } from 'vitest';

import { makeVideo } from '@/test/mocks/videos';

import { toClip, toClipRow } from './clip';

describe('toClip', () => {
  it('prefers the recording date over the upload date', () => {
    const video = makeVideo({
      id: 'a',
      created_at: '2026-12-10T00:00:00',
      source_created_at: '2026-11-08T00:00:00',
    });
    expect(toClip(video).date).toBe(Date.UTC(2026, 10, 8));
    expect(toClip({ ...video, source_created_at: null }).date).toBe(Date.UTC(2026, 11, 10));
  });

  it('puts the API base in front of the thumbnail and keeps a missing one as null', () => {
    const video = makeVideo({ id: 'a' });
    expect(toClip(video).thumbnailUrl).toBe('/api/videos/a/thumbnail');
    expect(toClip({ ...video, thumbnail_url: null }).thumbnailUrl).toBeNull();
  });

  it('takes a video as unseen when nobody is signed in', () => {
    expect(toClip(makeVideo({ id: 'a', seen: null })).isSeen).toBe(false);
  });

  it('has no category when the video has none', () => {
    expect(toClip(makeVideo({ id: 'a', categories: [] })).category).toBeNull();
  });
});

describe('toClipRow', () => {
  it('leaves out what is not processed and keeps the order', () => {
    const videos = [
      makeVideo({ id: 'pending', processing_status: 'pending' }),
      makeVideo({ id: 'first' }),
      makeVideo({ id: 'failed', processing_status: 'failed' }),
      makeVideo({ id: 'second' }),
      makeVideo({ id: 'third' }),
    ];
    const { clips, isUnready } = toClipRow(videos, 2);
    expect(clips.map((clip) => clip.id)).toEqual(['first', 'second']);
    expect(isUnready).toBe(false);
  });

  it('says when there are videos but none can be played', () => {
    const pending = makeVideo({ id: 'pending', processing_status: 'pending' });
    expect(toClipRow([pending], 2)).toEqual({ clips: [], isUnready: true });
    expect(toClipRow([], 2)).toEqual({ clips: [], isUnready: false });
  });
});
