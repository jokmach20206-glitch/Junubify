import { createRoot } from 'react-dom/client';
import React from 'react';
import ArtistCarousel from './ArtistCarousel.jsx';

const artists = [
  { id: 'chief-butee', name: 'Chief Butee', imageUrl: '../1794694060126.jpg', releases: 'O.G. · Confess' },
  { id: 'yung-bwoy', name: 'Yung Bwoy', imageUrl: '../1794694060126.jpg', releases: 'They Don’t Want · feat. Dogg Hustle' },
  { id: 'bbg', name: 'B.B.G', imageUrl: '../1794694060126.jpg', releases: 'Mac Hagar · Dark Mode' },
  { id: 'dogg-hustle', name: 'Dogg Hustle', imageUrl: '../1794694060126.jpg', releases: 'Faded · featured on They Don’t Want' },
];
let profileRoot;
let currentHost;
function renderArtistProfiles() {
  const content = document.querySelector('main.content');
  const featuredReleases = content?.querySelector('.featured-playlists');
  if (!featuredReleases) {
    currentHost?.remove();
    currentHost = null;
    profileRoot?.unmount();
    profileRoot = null;
    return;
  }
  if (!currentHost) {
    currentHost = document.createElement('div');
    currentHost.id = 'junubify-featured-artist-profiles';
    currentHost.className = 'sample-featured-artists';
    currentHost.setAttribute('aria-label', 'Featured artist profiles');
    profileRoot = createRoot(currentHost);
    profileRoot.render(<ArtistCarousel title="Featured artist profiles" items={artists}/>);
  }
  if (featuredReleases.nextElementSibling !== currentHost) featuredReleases.after(currentHost);
}
let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(() => { scheduled = false; renderArtistProfiles(); });
});
observer.observe(document.body, { childList: true, subtree: true });
renderArtistProfiles();
