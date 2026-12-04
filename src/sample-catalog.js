import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ArtistCarousel from './ArtistCarousel.jsx';
import artistCover from '../1794694060126.jpg';

const artists = [
  { id: 'chief-butee', name: 'Chief Butee', imageUrl: artistCover },
  { id: 'yung-bwoy', name: 'Yung Bwoy', imageUrl: artistCover },
  { id: 'bbg', name: 'B.B.G', imageUrl: artistCover },
  { id: 'dogg-hustle', name: 'Dogg Hustle', imageUrl: artistCover },
];

function renderArtistProfiles() {
  const content = document.querySelector('main.content');
  const featuredReleases = content?.querySelector('.featured-playlists');
  let host = document.getElementById('junubify-featured-artist-profiles');
  if (!featuredReleases) {
    if (host) {
      host.__artistCarouselRoot?.unmount();
      host.remove();
    }
    return;
  }
  if (!host) {
    host = document.createElement('div');
    host.id = 'junubify-featured-artist-profiles';
    host.className = 'sample-featured-artists';
    host.setAttribute('aria-label', 'Featured artist profiles');
    const root = createRoot(host);
    host.__artistCarouselRoot = root;
    root.render(React.createElement(ArtistCarousel, { title: 'Featured artist profiles', items: artists }));
  }
  if (featuredReleases.nextElementSibling !== host) featuredReleases.after(host);
}

let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(() => { scheduled = false; renderArtistProfiles(); });
});
observer.observe(document.body, { childList: true, subtree: true });
renderArtistProfiles();
