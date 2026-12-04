import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, Heart, ListMusic, Pause, Play, Repeat, Share2, Shuffle, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
import './all-songs-player.css';

import ogAudio from '../CHIEF BUTEE - OG.mp3';
import confessAudio from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import yungAudio from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import macHagarAudio from '../Mac Hagar .mp3';
import darkModeAudio from '../Dark Mode.mp3';
import fadedAudio from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import cover from '../1794694060126.jpg';

const songs = [
  { id: 'chief-butee-og', title: 'O.G.', artist: 'Chief Butee', album: 'Single', genre: 'Afrobeat', audioUrl: ogAudio, artistId: 'chief-butee' },
  { id: 'chief-butee-confess', title: 'Confess', artist: 'Chief Butee', album: 'Single', genre: 'Afrobeat', audioUrl: confessAudio, artistId: 'chief-butee' },
  { id: 'yung-bwoy-they-dont-want', title: 'They Don’t Want', artist: 'Yung Bwoy', album: 'Single', genre: 'Hip-Hop · Afrobeat', audioUrl: yungAudio, artistId: 'yung-bwoy' },
  { id: 'bbg-mac-hagar', title: 'Mac Hagar', artist: 'B.B.G', album: 'Single', genre: 'South Sudan Music', audioUrl: macHagarAudio, artistId: 'bbg' },
  { id: 'bbg-dark-mode', title: 'Dark Mode', artist: 'B.B.G', album: 'Single', genre: 'South Sudan Music', audioUrl: darkModeAudio, artistId: 'bbg' },
  { id: 'dogg-hustle-faded', title: 'Faded', artist: 'Dogg Hustle', album: 'Single', genre: 'South Sudan Music', audioUrl: fadedAudio, artistId: 'dogg-hustle' },
].map((song) => ({ ...song, cover }));

const formatTime = (value) => {
  const seconds = Number.isFinite(value) ? Math.floor(value) : 0;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

function readLikes() {
  try { return JSON.parse(window.localStorage.getItem('junubify-liked-tracks') || '{}'); } catch { return {}; }
}

function AllSongsPlayer() {
  const [track, setTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef(null);

  const allSongs = useMemo(() => {
    const byId = new Map(songs.map((song) => [song.id, song]));
    if (track?.id) byId.set(track.id, { ...songs.find((song) => song.id === track.id), ...track, cover: track.cover || cover });
    queue.forEach((song) => { if (song?.id && song?.audioUrl) byId.set(song.id, { ...song, cover: song.cover || cover }); });
    return [...byId.values()];
  }, [track, queue]);

  const startTrack = (requested, requestedQueue) => {
    if (!requested) return;
    const selected = songs.find((song) => song.id === requested.id) || { ...requested, cover: requested.cover || cover };
    if (!selected.audioUrl) {
      setError('Audio is not available for this song yet.');
      return;
    }
    const knownQueue = Array.isArray(requestedQueue)
      ? requestedQueue.filter((song) => song?.id !== selected.id && song?.audioUrl)
      : [...songs.filter((song) => song.id !== selected.id)];
    setQueue(knownQueue);
    setTrack(selected);
    setTime(0);
    setDuration(0);
    setError('');
    setLiked(Boolean(readLikes()[selected.id]));
    setIsOpen(true);
    setIsPlaying(true);
    setShowQueue(false);
  };

  useEffect(() => {
    const onPlayTrack = (event) => {
      const requested = typeof event.detail === 'string'
        ? songs.find((song) => song.id === event.detail)
        : event.detail;
      if (!requested) return;
      startTrack(requested, event.detail?.queue);
    };
    const onPlayArtist = (event) => {
      const artistId = event.detail?.artistId || event.detail;
      const artistSongs = songs.filter((song) => song.artistId === artistId);
      if (!artistSongs.length) return;
      const playlist = event.detail?.shuffle ? [...artistSongs].sort(() => Math.random() - 0.5) : artistSongs;
      startTrack(playlist[0], playlist.slice(1));
    };
    const onMainPlayerStart = () => {
      audioRef.current?.pause();
      setIsPlaying(false);
      setIsOpen(false);
    };
    const onProfileSongClick = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const row = target?.closest('.artist-ranked-song');
      if (!row || target.closest('.profile-icon-action, .offline-download-button, input, audio, a')) return;
      const title = row.querySelector('.sample-song-meta h3')?.textContent?.trim();
      const matchingSong = songs.find((song) => song.title === title);
      if (matchingSong) {
        event.preventDefault();
        event.stopPropagation();
        startTrack(matchingSong);
      }
    };
    window.addEventListener('junubify:play-track', onPlayTrack);
    window.addEventListener('junubify:play-artist', onPlayArtist);
    window.addEventListener('junubify:main-audio-start', onMainPlayerStart);
    document.addEventListener('click', onProfileSongClick, true);
    return () => {
      window.removeEventListener('junubify:play-track', onPlayTrack);
      window.removeEventListener('junubify:play-artist', onPlayArtist);
      window.removeEventListener('junubify:main-audio-start', onMainPlayerStart);
      document.removeEventListener('click', onProfileSongClick, true);
    };
  }, []);

  useEffect(() => {
    if (!track || !audioRef.current) return;
    audioRef.current.volume = volume;
    if (isPlaying) {
      audioRef.current.play().catch(() => {
        setIsPlaying(false);
        setError('Playback could not start. Tap play to try again.');
      });
    } else {
      audioRef.current.pause();
    }
  }, [track, isPlaying, volume]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('all-songs-player-open');
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.classList.remove('all-songs-player-open');
    };
  }, [isOpen]);

  const playNext = () => {
    if (queue.length) {
      const [next, ...remaining] = queue;
      startTrack(next, remaining);
      return;
    }
    if (repeat && track && audioRef.current) {
      audioRef.current.currentTime = 0;
      setIsPlaying(true);
      return;
    }
    setIsPlaying(false);
    setTime(0);
  };

  const playPrevious = () => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const index = allSongs.findIndex((song) => song.id === track?.id);
    if (index > 0) {
      const previous = allSongs[index - 1];
      startTrack(previous, [track, ...queue]);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const toggleLike = () => {
    const next = { ...readLikes() };
    let snapshots = {};
    try { snapshots = JSON.parse(window.localStorage.getItem('junubify-liked-track-snapshots') || '{}'); } catch { snapshots = {}; }
    if (next[track.id]) {
      delete next[track.id];
      delete snapshots[track.id];
    } else {
      next[track.id] = true;
      snapshots[track.id] = track;
    }
    try {
      window.localStorage.setItem('junubify-liked-tracks', JSON.stringify(next));
      window.localStorage.setItem('junubify-liked-track-snapshots', JSON.stringify(snapshots));
    } catch { /* Continue updating the player if local storage is unavailable. */ }
    setLiked(Boolean(next[track.id]));
    window.dispatchEvent(new CustomEvent('junubify:profile-likes-updated', { detail: next }));
  };

  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('track', track.id);
    try {
      if (navigator.share) await navigator.share({ title: `${track.title} · Junubify`, text: `Listen to ${track.title} by ${track.artist} on Junubify.`, url: url.href });
      else if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url.href);
      else setError(url.href);
    } catch (shareError) {
      if (shareError?.name !== 'AbortError') setError('Could not share this track.');
    }
  };

  if (!track) return null;
  const progress = duration ? Math.min(time / duration * 100, 100) : 0;

  return <>
    <audio ref={audioRef} src={track.audioUrl} preload="metadata" onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)} onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)} onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={playNext} onError={() => { setIsPlaying(false); setError('This song could not be loaded. Check the audio file and try again.'); }} />
    {isOpen && <div className="all-songs-player-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      <section className="all-songs-player" role="dialog" aria-modal="true" aria-label={`Now playing ${track.title}`}>
        <header className="all-songs-player-header">
          <button type="button" className="all-player-icon" onClick={() => setIsOpen(false)} aria-label="Minimize player"><ArrowDown size={19}/></button>
          <span>PLAYING FROM JUNUBIFY<strong>NOW PLAYING</strong></span>
          <button type="button" className="all-player-icon" onClick={share} aria-label="Share track"><Share2 size={19}/></button>
          <button type="button" className="all-player-icon all-player-close" onClick={() => setIsOpen(false)} aria-label="Close player"><X size={19}/></button>
        </header>
        <div className="all-songs-player-scroll">
          <div className="all-player-art-wrap"><img className="all-player-art" src={track.cover || cover} alt={`Cover art for ${track.title}`} onError={(event) => { event.currentTarget.src = cover; }} /><span className="all-player-art-tag">✦ JUNUBIFY SPOTLIGHT</span></div>
          <div className="all-player-track-info"><div><span className="all-player-eyebrow">{track.album || 'SINGLE'} · {track.genre || 'SOUTH SUDAN MUSIC'}</span><h1>{track.title}</h1><p>{track.artist || 'Independent artist'}</p></div><button type="button" className={`all-player-like ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-label={liked ? 'Unlike track' : 'Like track'} aria-pressed={liked}><Heart size={22} fill={liked ? 'currentColor' : 'none'}/></button></div>
          <div className="all-player-timeline"><input aria-label="Seek through track" type="range" min="0" max={duration || 1} step="0.1" value={Math.min(time, duration || 1)} style={{ '--player-progress': `${progress}%` }} onChange={(event) => { if (audioRef.current) audioRef.current.currentTime = Number(event.target.value); }} /><div><span>{formatTime(time)}</span><span>{formatTime(duration)}</span></div></div>
          <div className="all-player-controls">
            <button type="button" className={shuffle ? 'selected' : ''} onClick={() => { const next = !shuffle; setShuffle(next); setQueue((current) => { const rest = [...current]; if (next) return rest.sort(() => Math.random() - 0.5); return rest; }); }} aria-label={shuffle ? 'Turn shuffle off' : 'Turn shuffle on'} title="Shuffle"><Shuffle size={20}/></button>
            <button type="button" onClick={playPrevious} aria-label="Previous track"><SkipBack size={22} fill="currentColor"/></button>
            <button type="button" className="all-player-main-toggle" onClick={() => setIsPlaying((current) => !current)} aria-label={isPlaying ? 'Pause' : 'Play'}>{isPlaying ? <Pause size={27} fill="currentColor"/> : <Play size={27} fill="currentColor"/>}</button>
            <button type="button" onClick={playNext} aria-label="Next track" disabled={!queue.length && !repeat}><SkipForward size={22} fill="currentColor"/></button>
            <button type="button" className={repeat ? 'selected' : ''} onClick={() => setRepeat((current) => !current)} aria-label={repeat ? 'Turn repeat off' : 'Repeat current track'} title="Repeat"><Repeat size={20}/></button>
          </div>
          <label className="all-player-volume"><Volume2 size={18}/><span>Volume</span><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))}/><output>{Math.round(volume * 100)}%</output></label>
          <div className="all-player-queue-toggle"><span><ListMusic size={17}/> Up next <small>{queue.length} songs</small></span><button type="button" onClick={() => setShowQueue((current) => !current)}>{showQueue ? 'Hide' : 'Queue'}</button></div>
          {showQueue && <ol className="all-player-queue">{queue.length ? queue.map((song, index) => <li key={`${song.id}-${index}`}><button type="button" onClick={() => startTrack(song, queue.slice(index + 1))}><img src={song.cover || cover} alt=""/><span><strong>{song.title}</strong><small>{song.artist}</small></span><Play size={16}/></button></li>) : <li className="all-player-empty">You’ve reached the end of the queue.</li>}</ol>}
          <section className="all-player-info-card"><span className="all-player-eyebrow">LYRICS PREVIEW</span><p>{track.lyrics || 'Lyrics are not available for this track yet.'}</p></section>
          <section className="all-player-info-card"><span className="all-player-eyebrow">TRACK DETAILS</span><div className="all-player-credit"><strong>{track.artist || 'Independent artist'}</strong><small>Main artist</small></div><div className="all-player-credit"><strong>{track.album || 'Single'}</strong><small>Album</small></div>{Array.isArray(track.credits) && track.credits.map((credit, index) => <div className="all-player-credit" key={`${credit.name}-${index}`}><strong>{credit.name}</strong><small>{credit.role}</small></div>)}</section>
          {error && <p className="all-player-error" role="status">{error}</p>}
        </div>
      </section>
    </div>}
  </>;
}

const host = document.createElement('div');
host.id = 'junubify-profile-player';
document.body.appendChild(host);
createRoot(host).render(<AllSongsPlayer/>);
