import artistCover from '../1794694060126.jpg';
import chiefButeeOg from '../CHIEF BUTEE - OG.mp3';
import chiefButeeConfess from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import darkMode from '../Dark Mode.mp3';
import doggHustleFaded from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import macHagar from '../Mac Hagar .mp3';
import yungBwoyTheyDontWant from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import './sample-profile-cards.css';

const artists = [
  { id: 'chief-butee', name: 'Chief Butee', description: 'O.G. · Confess', tracks: [
    { title: 'O.G.', artist: 'Chief Butee', genre: 'Afrobeat', audio: chiefButeeOg },
    { title: 'Confess', artist: 'Chief Butee', genre: 'Afrobeat', audio: chiefButeeConfess },
  ] },
  { id: 'yung-bwoy', name: 'Yung Bwoy', description: 'They Don’t Want · feat. Dogg Hustle', tracks: [
    { title: 'They Don’t Want', artist: 'Yung Bwoy · feat. Dogg Hustle', genre: 'Hip-Hop / Afrobeat', audio: yungBwoyTheyDontWant },
  ] },
  { id: 'bbg', name: 'B.B.G', description: 'Mac Hagar · Dark Mode', tracks: [
    { title: 'Mac Hagar', artist: 'B.B.G', genre: 'South Sudan Music', audio: macHagar },
    { title: 'Dark Mode', artist: 'B.B.G', genre: 'South Sudan Music', audio: darkMode },
  ] },
];
const otherSamples = [{ title: 'Faded', artist: 'Dogg Hustle', genre: 'South Sudan Music', audio: doggHustleFaded }];
const allSamples = artists.flatMap((artist) => artist.tracks).concat(otherSamples);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

function artistCards() {
  return artists.map((artist) => `
    <article class="sample-artist-feature-card">
      <img src="${escapeHtml(artistCover)}" alt="${escapeHtml(artist.name)} profile cover" loading="lazy">
      <div class="sample-artist-feature-copy"><span class="eyebrow">ARTIST</span><h3>${escapeHtml(artist.name)}</h3><p>${escapeHtml(artist.description)}</p>
      <button type="button" data-open-profile="${escapeHtml(artist.id)}">View ${escapeHtml(artist.name)} profile</button></div>
    </article>`).join('');
}

function buildSection(isGenre) {
  const section = document.createElement('section');
  section.className = 'junubify-sample-catalog';
  section.setAttribute('aria-label', 'Artist sample catalog');
  section.innerHTML = `
    <div class="section-heading"><div><span class="eyebrow">MUSIC CATALOG</span><h2>Local releases</h2></div><span class="trending-track-count">${allSamples.length} audio files</span></div>
    <p class="muted">${isGenre ? 'Local music available in this genre.' : 'Recently uploaded repository audio is available in the catalog.'}</p>
    <div class="track-list sample-audio-list">${allSamples.map((sample, index) => `
      <article class="sample-audio-card" data-sample-card>
        <img class="sample-audio-cover" src="${escapeHtml(artistCover)}" alt="Cover for ${escapeHtml(sample.title)}" loading="lazy">
        <div class="sample-audio-details"><span class="sample-audio-kicker">LOCAL RELEASE · ${String(index + 1).padStart(2, '0')}</span><strong>${escapeHtml(sample.title)}</strong><span>${escapeHtml(sample.artist)} · ${escapeHtml(sample.genre)}</span>
          <audio preload="metadata" src="${escapeHtml(sample.audio)}" data-sample-audio></audio>
          <div class="sample-audio-controls"><button type="button" data-audio-toggle aria-label="Play ${escapeHtml(sample.title)}">▶</button><input type="range" min="0" max="1000" value="0" step="1" data-audio-seek aria-label="Seek ${escapeHtml(sample.title)}"><time data-audio-time>0:00</time></div>
        </div>
      </article>`).join('')}</div>`;
  section.querySelectorAll('[data-sample-card]').forEach((card) => {
    const audio = card.querySelector('[data-sample-audio]');
    const toggle = card.querySelector('[data-audio-toggle]');
    const seek = card.querySelector('[data-audio-seek]');
    const time = card.querySelector('[data-audio-time]');
    const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    toggle.addEventListener('click', () => {
      if (audio.paused) {
        section.querySelectorAll('[data-sample-audio]').forEach((otherAudio) => {
          if (otherAudio !== audio) {
            otherAudio.pause();
            const otherCard = otherAudio.closest('[data-sample-card]');
            const otherToggle = otherCard?.querySelector('[data-audio-toggle]');
            if (otherToggle) { otherToggle.textContent = '▶'; otherToggle.setAttribute('aria-label', 'Play'); }
          }
        });
        audio.play().catch(() => { time.textContent = 'Audio unavailable'; });
      } else audio.pause();
    });
    audio.addEventListener('play', () => { toggle.textContent = 'Ⅱ'; toggle.setAttribute('aria-label', 'Pause'); });
    audio.addEventListener('pause', () => { toggle.textContent = '▶'; toggle.setAttribute('aria-label', 'Play'); });
    audio.addEventListener('timeupdate', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      time.textContent = `${formatTime(audio.currentTime)} / ${Number.isFinite(audio.duration) ? formatTime(audio.duration) : '0:00'}`;
    });
    audio.addEventListener('loadedmetadata', () => { time.textContent = `0:00 / ${formatTime(audio.duration)}`; });
    audio.addEventListener('ended', () => { seek.value = '0'; });
    seek.addEventListener('input', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
    });
  });
  return section;
}

let sampleHost;
let featuredHost;
let activeGenreView = false;
let scheduled = false;
function syncCatalog() {
  scheduled = false;
  const content = document.querySelector('main.content');
  if (!content) return;

  const featured = content.querySelector('.featured-playlists');
  if (featured) {
    if (!featuredHost) {
      featuredHost = document.createElement('section');
      featuredHost.className = 'sample-featured-artists';
      featuredHost.setAttribute('aria-label', 'Featured artist profiles');
    }
    if (featuredHost.parentElement !== featured.parentElement) featured.after(featuredHost);
    if (!featuredHost.dataset.ready) {
      featuredHost.innerHTML = `<div class="section-heading"><div><span class="eyebrow">ARTISTS</span><h2>Featured artist profiles</h2></div></div><div class="sample-artist-feature-grid">${artistCards()}</div>`;
      featuredHost.querySelectorAll('[data-open-profile]').forEach((button) => button.addEventListener('click', () => window.dispatchEvent(new CustomEvent('junubify:open-artist-profile', { detail: button.dataset.openProfile }))));
      featuredHost.dataset.ready = 'true';
    }
  }

  const genreView = content.querySelector('.genre-detail-content');
  const target = genreView || content.querySelector('.genre-section') || content.querySelector('#catalog') || content;
  if (!sampleHost) sampleHost = document.createElement('div');
  if (sampleHost.parentElement !== target) {
    if (genreView) target.append(sampleHost);
    else if (target.classList.contains('genre-section')) target.after(sampleHost);
    else target.append(sampleHost);
    activeGenreView = !genreView;
  }
  const nextIsGenre = Boolean(genreView);
  if (!sampleHost.firstElementChild || activeGenreView !== nextIsGenre) {
    sampleHost.replaceChildren(buildSection(nextIsGenre));
    activeGenreView = nextIsGenre;
  }
}
function scheduleSync() {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(syncCatalog);
}
const observer = new MutationObserver(scheduleSync);
observer.observe(document.body, { childList: true, subtree: true });
scheduleSync();
window.addEventListener('popstate', scheduleSync);
