import artistCover from '../1794694060126.jpg';
import ogAudio from '../CHIEF BUTEE - OG.mp3';
import confessAudio from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import yungAudio from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import macHagarAudio from '../Mac Hagar .mp3';
import darkModeAudio from '../Dark Mode.mp3';
import fadedAudio from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import './weekly-spotlight.css';

const weeklyTracks = [
  { id: 'chief-butee-og', title: 'O.G.', artist: 'Chief Butee', genre: 'Afrobeat', audioUrl: ogAudio, listens: '148.5K' },
  { id: 'chief-butee-confess', title: 'Confess', artist: 'Chief Butee', genre: 'Afrobeat', audioUrl: confessAudio, listens: '96.2K' },
  { id: 'yung-bwoy-they-dont-want', title: 'They Don’t Want', artist: 'Yung Bwoy', genre: 'Hip-Hop · Afrobeat', audioUrl: yungAudio, listens: '82.7K' },
  { id: 'bbg-mac-hagar', title: 'Mac Hagar', artist: 'B.B.G', genre: 'South Sudan Music', audioUrl: macHagarAudio, listens: '64.1K' },
  { id: 'bbg-dark-mode', title: 'Dark Mode', artist: 'B.B.G', genre: 'South Sudan Music', audioUrl: darkModeAudio, listens: '51.8K' },
  { id: 'dogg-hustle-faded', title: 'Faded', artist: 'Dogg Hustle', genre: 'South Sudan Music', audioUrl: fadedAudio, listens: '43.6K' },
];

function trackMarkup(track, index) {
  return `<article class="weekly-pick-card">
    <img class="weekly-pick-art" src="${artistCover}" alt="Cover art for ${track.title}" loading="lazy" />
    <div class="weekly-pick-details">
      <span class="weekly-pick-rank">#0${index + 1} · ${track.listens} LISTENS</span>
      <h3>${track.title}</h3><p>${track.artist} <span>·</span> ${track.genre}</p>
      <button class="weekly-play-button" type="button" data-weekly-track="${track.id}" aria-label="Play ${track.title} by ${track.artist}"><span aria-hidden="true">▶</span> Play track</button>
    </div>
  </article>`;
}

function dispatchPlay(track) {
  window.dispatchEvent(new CustomEvent('junubify:play-track', {
    detail: {
      ...track,
      album: 'Single',
      cover: artistCover,
      artistId: track.artist === 'Chief Butee' ? 'chief-butee' : track.artist === 'Yung Bwoy' ? 'yung-bwoy' : track.artist === 'B.B.G' ? 'bbg' : 'dogg-hustle',
    },
  }));
}

function renderWeeklySpotlight() {
  const featured = document.querySelector('main.content .featured-artist');
  if (!featured) return;

  const content = featured.parentElement;
  let picks = document.getElementById('weekly-spotlight-picks');
  if (featured.dataset.weeklySpotlight !== 'true') {
    featured.classList.add('weekly-track-spotlight');
    featured.innerHTML = `
      <button class="weekly-hero-card" type="button" aria-expanded="false" aria-controls="weekly-spotlight-picks" aria-label="Show all six tracks in the weekly spotlight">
        <img class="weekly-hero-image" src="${artistCover}" alt="Chief Butee featured artist artwork" />
        <span class="weekly-hero-shade" aria-hidden="true"></span>
        <span class="weekly-hero-top"><span class="weekly-pill">✦ TRACK OF THE WEEK · #01</span><span class="weekly-pill weekly-listens">🔥 148.5K Listens</span></span>
        <span class="weekly-hero-copy"><span class="weekly-eyebrow">JUNUBIFY SPOTLIGHT · AFROBEAT</span><strong>O.G.</strong><span class="weekly-artist">Chief Butee</span><span class="weekly-subtitle">This week’s #01 Spotlight on Junubify</span><span class="weekly-expand-hint">See all 6 <span aria-hidden="true">⌄</span></span></span>
      </button>
      <div class="weekly-hero-actions"><button class="weekly-feature-play" type="button" data-weekly-track="chief-butee-og"><span aria-hidden="true">▶</span> Play featured track</button><span class="weekly-action-note">Tap the card to reveal this week’s full chart</span></div>`;
    featured.dataset.weeklySpotlight = 'true';
    featured.querySelector('.weekly-hero-card').addEventListener('click', () => {
      const expanded = featured.querySelector('.weekly-hero-card').getAttribute('aria-expanded') === 'true';
      featured.querySelector('.weekly-hero-card').setAttribute('aria-expanded', String(!expanded));
      const panel = document.getElementById('weekly-spotlight-picks');
      if (panel) panel.hidden = expanded;
    });
    featured.querySelectorAll('[data-weekly-track]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const track = weeklyTracks.find((item) => item.id === button.dataset.weeklyTrack);
        if (track) dispatchPlay(track);
      });
    });
  }

  if (!picks) {
    picks = document.createElement('section');
    picks.id = 'weekly-spotlight-picks';
    picks.className = 'weekly-spotlight-picks';
    picks.hidden = true;
    picks.setAttribute('aria-label', 'All six weekly spotlight tracks');
    picks.innerHTML = `<header class="weekly-picks-heading"><div><span class="weekly-eyebrow">MORE FROM THIS WEEK’S CHART</span><h2>Rest of the Weekly Spotlight</h2><p>Six picks from the Junubify catalog. Choose any track to listen.</p></div><button class="weekly-collapse" type="button">Collapse picks <span aria-hidden="true">⌃</span></button></header><div class="weekly-picks-grid">${weeklyTracks.map(trackMarkup).join('')}</div>`;
    picks.querySelector('.weekly-collapse').addEventListener('click', () => {
      picks.hidden = true;
      featured.querySelector('.weekly-hero-card')?.setAttribute('aria-expanded', 'false');
      featured.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    picks.querySelectorAll('[data-weekly-track]').forEach((button) => {
      button.addEventListener('click', () => {
        const track = weeklyTracks.find((item) => item.id === button.dataset.weeklyTrack);
        if (track) dispatchPlay(track);
      });
    });
  }
  if (featured.nextElementSibling !== picks) featured.after(picks);
}

let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(() => {
    scheduled = false;
    renderWeeklySpotlight();
  });
});
observer.observe(document.body, { childList: true, subtree: true });
renderWeeklySpotlight();
