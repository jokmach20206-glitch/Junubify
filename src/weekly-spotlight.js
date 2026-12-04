import artistCover from '../1794694060126.jpg';
import chiefButeeOg from '../CHIEF BUTEE - OG.mp3';

function renderWeeklySpotlight() {
  const featured = document.querySelector('main.content .featured-artist');
  if (!featured || featured.dataset.weeklySpotlight === 'true') return;
  featured.classList.add('weekly-track-spotlight');
  featured.innerHTML = `
    <div class="weekly-spotlight-art"><img src="${artistCover}" alt="Junubify music cover"/><span class="weekly-spotlight-ribbon">THIS WEEK’S SPOTLIGHT</span><span class="weekly-spotlight-sparkle" aria-hidden="true">✦</span><span class="weekly-spotlight-number">#01</span></div>
    <div class="weekly-spotlight-copy"><span class="eyebrow">✦ TRACK OF THE WEEK · JUNUBIFY SPOTLIGHT</span><h2>O.G.</h2><p>Chief Butee · Afrobeat</p><span class="weekly-spotlight-note">A featured pick from the Junubify catalog</span><button type="button" data-weekly-play><span aria-hidden="true">▶</span> Play featured track</button></div>`;
  featured.querySelector('[data-weekly-play]').addEventListener('click', () => window.dispatchEvent(new CustomEvent('junubify:play-track', {
    detail: { id: 'chief-butee-og', title: 'O.G.', artist: 'Chief Butee', album: 'Single', genre: 'Afrobeat', audioUrl: chiefButeeOg, cover: artistCover, artistId: 'chief-butee' },
  })));
  featured.dataset.weeklySpotlight = 'true';
}

let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(() => { scheduled = false; renderWeeklySpotlight(); });
});
observer.observe(document.body, { childList: true, subtree: true });
renderWeeklySpotlight();
