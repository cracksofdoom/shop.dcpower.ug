'use client';

import { useState } from 'react';

/**
 * Gallery video facade (the `Gallery` entry on the client allowlist). The server renders the
 * poster inside a real link to YouTube, so the video plays without JavaScript too; with it, a
 * plain click swaps in the privacy-enhanced player here instead of leaving the shop.
 */
export function YouTubePlayer({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        ref={(node) => node?.focus()}
        className="video-tile__player"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }
  return (
    <a
      className="video-tile__poster"
      href={`https://www.youtube.com/watch?v=${id}`}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        setPlaying(true);
      }}
    >
      {children}
    </a>
  );
}
