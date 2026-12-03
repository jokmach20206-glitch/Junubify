import chiefButeeOg from '../CHIEF BUTEE - OG.mp3';
import darkMode from '../Dark Mode.mp3';
import doggHustleFaded from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import macHagar from '../Mac Hagar .mp3';
import yungBwoyTheyDontWant from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';

const samples = [
  { title: 'O.G.', artist: 'Chief Butee', genre: 'Afrobeat', audio: chiefButeeOg },
  { title: 'Dark Mode', artist: 'Artist credit to confirm', genre: 'Genre to confirm', audio: darkMode },
  { title: 'Faded', artist: 'Dogg Hustle', genre: 'Genre to confirm', audio: doggHustleFaded },
  { title: 'Mac Hagar', artist: 'Artist / title credit to confirm', genre: 'Genre to confirm', audio: macHagar },
  { title: 'They Don’t Want', artist: 'Yung Bwoy · feat. Dogg Hustle', genre: 'Hip-Hop / Afrobeat', audio: yungBwoyTheyDontWant },
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

function buildSection(isGenre) {
  const section = document.createElement('section');
  section.className = 'junubify-temporary-sample-catalog';
  section.setAttribute('aria-label', 'Temporary sample audio catalog');
  section.innerHTML = `
    <div class="section-heading"><div><span class="eyebrow">TEMPORARY PROJECT CONTENT</span><h2>Sample songs · remove before launch</h2></div><span class="trending-track-count">${samples.length} audio files</span></div>
    <p class="muted">${isGenre ? 'Temporary demo placements shown in this genre view; confirm each track’s real genre before publishing.' : 'Recently uploaded repository audio is playable here and included in the temporary sample catalog. Confirm metadata and rights before publishing.'}</p>
    <div class="track-list">${samples.map((sample, index) => `
      <article class="track-row temporary-sample-track">
        <span class="track-number">${String(index + 1).padStart(2, '0')}</span>
        <div class="track-art" aria-hidden="true"><span>♫</span></div>
        <div class="track-meta"><strong>${escapeHtml(sample.title)}</strong><span>${escapeHtml(sample.artist)} · ${escapeHtml(sample.genre)}</span></div>
        <div class="track-stats"><audio controls preload="none" src="${escapeHtml(sample.audio)}" aria-label="Play ${escapeHtml(sample.title)}"></audio></div>
      </article>`).join('')}</div>
    <small class="muted">Temporary samples are clearly labeled. Filename-derived credits are unverified; Dark Mode and Mac Hagar metadata need confirmation.</small>`;
  return section;
}

let activeHost = null;
let activeTarget = null;
let activeIsGenre = null;
let scheduled = false;

function syncSampleCatalog() {
  scheduled = false;
  const content = document.querySelector('main.content');
  if (!content) return;
  const genreView = content.querySelector('.genre-detail-content');
  const target = genreView || content.querySelector('.genre-section') || content.querySelector('#catalog') || content;
  const isGenre = Boolean(genreView);
  if (!activeHost) {
    activeHost = document.createElement('div');
    activeHost.id = 'junubify-temporary-sample-catalog';
  }
  if (activeHost.parentElement !== target) {
    if (isGenre) target.append(activeHost);
    else if (target.classList.contains('genre-section')) target.after(activeHost);
    else target.append(activeHost);
    activeTarget = target;
    activeIsGenre = null;
  }
  if (activeIsGenre !== isGenre) {
    activeHost.replaceChildren(buildSection(isGenre));
    activeIsGenre = isGenre;
  }
}

function scheduleSync() {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(syncSampleCatalog);
}

const observer = new MutationObserver(scheduleSync);
observer.observe(document.body, { childList: true, subtree: true });
scheduleSync();
window.addEventListener('popstate', scheduleSync);
