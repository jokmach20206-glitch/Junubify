import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, Heart, ListMusic, Pause, Play, Share2, Shuffle, Volume2, X } from 'lucide-react';
import { OfflineDownloadButton } from './enhancements.jsx';
import './profile-player.css';

import ogAudio from '../CHIEF BUTEE - OG.mp3';
import confessAudio from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import yungAudio from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import macHagarAudio from '../Mac Hagar .mp3';
import darkModeAudio from '../Dark Mode.mp3';
import fadedAudio from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import cover from '../1794694060126.jpg';

const profiles = {
  'chief-butee': [
    { id: 'chief-butee-og', title: 'O.G.', artist: 'Chief Butee', album: 'Single', genre: 'Afrobeat', audioUrl: ogAudio },
    { id: 'chief-butee-confess', title: 'Confess', artist: 'Chief Butee', album: 'Single', genre: 'Afrobeat', audioUrl: confessAudio, credits: [{ name: 'Val Sparks', role: 'Producer (filename credit)' }] },
  ],
  'yung-bwoy': [
    { id: 'yung-bwoy-they-dont-want', title: 'They Don’t Want', artist: 'Yung Bwoy', album: 'Single', genre: 'Hip-Hop / Afrobeat', audioUrl: yungAudio, credits: [{ name: 'Dogg Hustle', role: 'Featured artist (filename credit)' }] },
  ],
  bbg: [
    { id: 'bbg-mac-hagar', title: 'Mac Hagar', artist: 'B.B.G', album: 'Single', genre: 'South Sudan Music', audioUrl: macHagarAudio },
    { id: 'bbg-dark-mode', title: 'Dark Mode', artist: 'B.B.G', album: 'Single', genre: 'South Sudan Music', audioUrl: darkModeAudio },
  ],
  'dogg-hustle': [
    { id: 'dogg-hustle-faded', title: 'Faded', artist: 'Dogg Hustle', album: 'Single', genre: 'South Sudan Music', audioUrl: fadedAudio },
  ],
};
const songs = Object.entries(profiles).flatMap(([artistId, artistSongs]) => artistSongs.map((song) => ({ ...song, cover, artistId })));
const durationLabel = (value) => {
  const seconds = Number.isFinite(value) ? Math.floor(value) : 0;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
function likedState() {
  try { return JSON.parse(localStorage.getItem('junubify-liked-tracks') || '{}'); } catch { return {}; }
}

function ProfilePlayer() {
  const [track, setTrack] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [liked, setLiked] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [queue, setQueue] = useState([]);
  const audioRef = useRef(null);
  const visible = Boolean(track);
  const artistQueue = useMemo(() => track ? (profiles[track.artistId] || []).map((song) => ({ ...song, cover, artistId: track.artistId })) : [], [track]);

  useEffect(() => {
    const openTrack = (event) => {
      const requested = typeof event.detail === 'string' ? songs.find((song) => song.id === event.detail) : event.detail;
      if (!requested) return;
      const match = songs.find((song) => song.id === requested.id) || requested;
      window.dispatchEvent(new Event('junubify:profile-audio-start'));
      const artistId = match.artistId || Object.keys(profiles).find((key) => profiles[key].some((song) => song.id === match.id));
      setQueue((profiles[artistId] || []).map((song) => ({ ...song, cover, artistId })).filter((song) => song.id !== match.id));
      setTrack({ ...match, artistId, cover: match.cover || cover });
      setIsOpen(true);
      setTime(0);
      setDuration(0);
      setLiked(Boolean(likedState()[match.id]));
      setPlaying(true);
    };
    const openArtistPlaylist = (event) => {
      const artistId = event.detail?.artistId || event.detail;
      const artistSongs = (profiles[artistId] || []).map((song) => ({ ...song, cover, artistId }));
      if (!artistSongs.length) return;
      const playlist = event.detail?.shuffle ? [...artistSongs].sort(() => Math.random() - 0.5) : artistSongs;
      const [first, ...rest] = playlist;
      window.dispatchEvent(new Event('junubify:profile-audio-start'));
      setQueue(rest);
      setTrack(first);
      setIsOpen(true);
      setTime(0);
      setDuration(0);
      setLiked(Boolean(likedState()[first.id]));
      setPlaying(true);
    };
    const stopForMainTrack = () => {
      audioRef.current?.pause();
      setPlaying(false);
      setIsOpen(false);
    };
    const onProfileSongClick = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const row = target?.closest('.artist-ranked-song');
      if (!row || target.closest('.profile-icon-action, .offline-download-button, input, audio, a')) return;
      const title = row.querySelector('.sample-song-meta h3')?.textContent?.trim();
      const song = songs.find((item) => item.title === title);
      if (song) { event.preventDefault(); event.stopPropagation(); openTrack({ detail: song }); }
    };
    window.addEventListener('junubify:play-track', openTrack);
    window.addEventListener('junubify:play-artist', openArtistPlaylist);
    window.addEventListener('junubify:main-audio-start', stopForMainTrack);
    document.addEventListener('click', onProfileSongClick, true);
    return () => {
      window.removeEventListener('junubify:play-track', openTrack);
      window.removeEventListener('junubify:play-artist', openArtistPlaylist);
      window.removeEventListener('junubify:main-audio-start', stopForMainTrack);
      document.removeEventListener('click', onProfileSongClick, true);
    };
  }, []);

  useEffect(() => {
    if (!visible || !audioRef.current) return;
    audioRef.current.volume = volume;
    if (playing) audioRef.current.play().catch(() => setPlaying(false));
    else audioRef.current.pause();
  }, [visible, track, playing, volume]);

  useEffect(() => {
    if (!visible || !isOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('profile-player-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('profile-player-open');
    };
  }, [visible, isOpen]);

  if (!track) return null;

  const playAt = (nextTrack, remaining = []) => {
    setQueue(remaining);
    setTrack(nextTrack);
    setTime(0);
    setDuration(0);
    setLiked(Boolean(likedState()[nextTrack.id]));
    setPlaying(true);
  };
  const advance = (direction) => {
    const source = queue.length ? queue : artistQueue;
    if (!source.length) return;
    const next = source[0];
    playAt(next, source.slice(1));
  };
  const toggleLike = () => {
    const next = { ...likedState() };
    let snapshots = {};
    try { snapshots = JSON.parse(localStorage.getItem('junubify-liked-track-snapshots') || '{}'); } catch { snapshots = {}; }
    if (next[track.id]) { delete next[track.id]; delete snapshots[track.id]; }
    else { next[track.id] = true; snapshots[track.id] = track; }
    try {
      localStorage.setItem('junubify-liked-tracks', JSON.stringify(next));
      localStorage.setItem('junubify-liked-track-snapshots', JSON.stringify(snapshots));
    } catch { /* Keep the current view responsive if local storage is unavailable. */ }
    setLiked(Boolean(next[track.id]));
    window.dispatchEvent(new CustomEvent('junubify:profile-likes-updated', { detail: next }));
  };
  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('track', track.id);
    try {
      if (navigator.share) await navigator.share({ title: `${track.title} · Junubify`, text: `Listen to ${track.title} by ${track.artist} on Junubify.`, url: url.href });
      else if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url.href);
    } catch { /* Share sheet dismissed. */ }
  };

  return <>
    <audio ref={audioRef} src={track.audioUrl} preload="metadata" onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)} onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onEnded={() => { if (queue.length) { const [next, ...rest] = queue; playAt(next, rest); } else { setPlaying(false); setTime(0); } }} />
    {isOpen && <div className="profile-player-backdrop" role="presentation">
    <section className="profile-player-view" role="dialog" aria-modal="true" aria-label={`Now playing ${track.title}`}>
      <header className="profile-player-header"><button type="button" onClick={() => setIsOpen(false)} aria-label="Back to artist profile"><ArrowLeft size={19}/><span>Back</span></button><span>PLAYING FROM JUNUBIFY<br/><b>NOW PLAYING</b></span><button type="button" onClick={share} aria-label="Share song"><Share2 size={19}/></button><button type="button" onClick={() => setIsOpen(false)} aria-label="Close player"><X size={19}/></button></header>
      <div className="profile-player-scroll">
        <img className="profile-player-art" src={track.cover || cover} alt={`Cover art for ${track.title}`} />
        <div className="profile-player-track-info"><div><span className="profile-player-eyebrow">{track.album || 'SINGLE'}</span><h1>{track.title}</h1><p>{track.artist}</p></div><button className={`profile-player-like ${liked ? 'liked' : ''}`} onClick={toggleLike} type="button" aria-label={liked ? 'Unlike song' : 'Like song'} aria-pressed={liked}><Heart size={22} fill={liked ? 'currentColor' : 'none'}/></button></div>
        <div className="profile-player-timeline"><input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(time, duration || 1)} onChange={(event) => { if (audioRef.current) audioRef.current.currentTime = Number(event.target.value); }} aria-label="Seek song"/><div><time>{durationLabel(time)}</time><time>{durationLabel(duration)}</time></div></div>
        <div className="profile-player-controls"><button type="button" className={shuffle ? 'selected' : ''} onClick={() => { setShuffle((current) => !current); if (!shuffle) setQueue((current) => [...current].sort(() => Math.random() - 0.5)); }} aria-label="Toggle shuffle"><Shuffle size={21}/></button><button type="button" onClick={() => advance(-1)} aria-label="Previous song"><ArrowLeft size={22}/></button><button className="profile-player-main-toggle" type="button" onClick={() => setPlaying((current) => !current)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={27} fill="currentColor"/> : <Play size={27} fill="currentColor"/>}</button><button type="button" onClick={() => advance(1)} aria-label="Next song"><ArrowRight size={22}/></button><button type="button" onClick={() => setTime(0)} aria-label="Restart song"><ListMusic size={20}/></button></div>
        <div className="profile-player-volume"><Volume2 size={17}/><span>Volume</span><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume"/><output>{Math.round(volume * 100)}%</output><OfflineDownloadButton track={{ ...track, requiresSubscription: false }}/></div>
        <section className="profile-player-info-card"><div><span className="profile-player-eyebrow">LYRICS PREVIEW</span><h2>Lyrics</h2></div><p>{track.lyrics || 'Lyrics are not available for this track yet.'}</p></section>
        <section className="profile-player-info-card profile-player-credits"><div><span className="profile-player-eyebrow">TRACK DETAILS</span><h2>Credits</h2></div><div className="profile-player-credit"><span>{track.artist}</span><small>Main artist</small></div><div className="profile-player-credit"><span>{track.album || 'Single'}</span><small>Release</small></div>{(track.credits || []).map((credit, index) => <div className="profile-player-credit" key={`${credit.name}-${index}`}><span>{credit.name}</span><small>{credit.role}</small></div>)}</section>
      </div>
    </section>
    </div>}
  </>;
}

const host = document.createElement('div');
host.id = 'junubify-profile-player';
document.body.appendChild(host);
createRoot(host).render(<ProfilePlayer/>);
