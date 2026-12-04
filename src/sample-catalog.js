import artistCover from '../1794694060126.jpg';

const artists = [
  { id: 'chief-butee', name: 'Chief Butee', releases: 'O.G. · Confess' },
  { id: 'yung-bwoy', name: 'Yung Bwoy', releases: 'They Don’t Want · feat. Dogg Hustle' },
  { id: 'bbg', name: 'B.B.G', releases: 'Mac Hagar · Dark Mode' },
  { id: 'dogg-hustle', name: 'Dogg Hustle', releases: 'Faded · featured on They Don’t Want' },
];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

function renderArtistProfiles() {
  const content = document.querySelector('main.content');
  if (!content) return;

  const featuredReleases = content.querySelector('.featured-playlists');
  let profileSection = document.getElementById('junubify-featured-artist-profiles');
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
      <div class="section-heading"><div><span class="eyebrow">ARTISTS</span><h2>Featured artist profiles</h2></div>
        <div class="artist-carousel-controls"><button type="button" data-artist-scroll="left" aria-label="Scroll artists left">‹</button><button type="button" data-artist-scroll="right" aria-label="Scroll artists right">›</button></div>
      </div>
      <label class="artist-directory-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search artists" aria-label="Search artist profiles"></label>
      <div class="sample-artist-carousel" tabindex="0" aria-label="Artist profiles">${artists.map((artist) => `
        <article class="sample-artist-feature-card" role="button" tabindex="0" data-artist-card="${escapeHtml(artist.id)}" aria-label="Open ${escapeHtml(artist.name)} profile">
          <img src="${escapeHtml(artistCover)}" alt="${escapeHtml(artist.name)} profile cover" loading="lazy">
          <div class="sample-artist-feature-copy"><span class="eyebrow">ARTIST</span><h3>${escapeHtml(artist.name)}</h3><p>${escapeHtml(artist.releases)}</p><span class="artist-card-open-hint">Open artist profile →</span></div>
        </article>`).join('')}</div>`;

    const carousel = profileSection.querySelector('.sample-artist-carousel');
    const openProfile = (card) => window.dispatchEvent(new CustomEvent('junubify:open-artist-profile', { detail: card.dataset.artistCard }));
    profileSection.querySelectorAll('[data-artist-card]').forEach((card) => {
      card.addEventListener('click', () => openProfile(card));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openProfile(card);
        }
      });
    });
    profileSection.querySelectorAll('[data-artist-scroll]').forEach((button) => {
      button.addEventListener('click', () => carousel.scrollBy({ left: button.dataset.artistScroll === 'left' ? -300 : 300, behavior: 'smooth' }));
    });
    profileSection.querySelector('.artist-directory-search').addEventListener('input', (event) => {
      const needle = event.currentTarget.querySelector('input').value.trim().toLowerCase();
      profileSection.querySelectorAll('[data-artist-card]').forEach((card) => {
        card.hidden = needle && !card.textContent.toLowerCase().includes(needle);
      });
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
