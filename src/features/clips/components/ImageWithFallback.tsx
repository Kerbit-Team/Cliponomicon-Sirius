import { useState, type ReactNode } from 'react';

interface ImageWithFallbackProps {
  src: string | null;
  /** Shown when there is no picture or it does not load. */
  fallback: ReactNode;
  className?: string;
  /** For a picture seen without scrolling; the rest load when they come near. */
  priority?: boolean;
}

/** A decorative picture: the text next to it already says what it shows. */
export function ImageWithFallback({ src, fallback, className, priority }: ImageWithFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src === null || src === failedSrc) {
    return fallback;
  }
  return (
    <img
      src={src}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      // A game's cover comes from another site, which has no business knowing this instance.
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
