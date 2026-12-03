import artistCover from '../1794694060126.jpg';

const artists = [
  { id: 'chief-butee', name: 'Chief Butee', releases: 'O.G. · Confess' },
  { id: 'yung-bwoy', name: 'Yung Bwoy', releases: 'They Don’t Want · feat. Dogg Hustle' },
  { id: 'bbg', name: 'B.B.G', releases: 'Mac Hagar · Dark Mode' },
];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

function renderArtistProfiles() {
  const content = document.querySelector('main.content');
  if (!content) return;

  const featuredReleases = content.querySelector('.featured-playlists');
  let profileSection = document.getElementById('junubify-featured-artist-profiles');

  // Do not show the homepage artist showcase in genre details or other tabs.
  if (!featuredReleases) {
    profileSection?.remove();
    return;
  }

  if (!profileSection) {
    profileSection = document.createElement('section');
    profileSection.id = 'junubify-featured-artist-profiles';
    profileSection.className = 'sample-featured-artists';
    profileSection.setAttribute('aria-label', 'Featured artist profiles');
    profileSection.innerHTML = `
      <div class="section-heading"><div><span class="eyebrow">ARTISTS</span><h2>Featured artist profiles</h2></div></div>
      <div class="sample-artist-feature-grid">${artists.map((artist) => `
        <article class="sample-artist-feature-card">
          <img src="${escapeHtml(artistCover)}" alt="${escapeHtml(artist.name)} profile cover" loading="lazy">
          <div class="sample-artist-feature-copy"><span class="eyebrow">ARTIST</span><h3>${escapeHtml(artist.name)}</h3><p>${escapeHtml(artist.releases)}</p>
          <button type="button" data-open-profile="${escapeHtml(artist.id)}">View ${escapeHtml(artist.name)} profile</button></div>
        </article>`).join('')}</div>`;
    profileSection.querySelectorAll('[data-open-profile]').forEach((button) => {
      button.addEventListener('click', () => window.dispatchEvent(new CustomEvent('junubify:open-artist-profile', { detail: button.dataset.openProfile })));
    });
  }

  if (featuredReleases.nextElementSibling !== profileSection) featuredReleases.after(profileSection);
}

let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(() => {
    scheduled = false;
    renderArtistProfiles();
  });
});
observer.observe(document.body, { childList: true, subtree: true });
renderArtistProfiles();
