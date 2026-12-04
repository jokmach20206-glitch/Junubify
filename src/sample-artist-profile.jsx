import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowUpRight, BadgeCheck, CalendarDays, Disc3, Download, ExternalLink, Heart, Instagram, Mail, MapPin, Music2, Pause, Play, Search, Share2, Shuffle, X, Youtube } from 'lucide-react';
import yungBwoyTrack from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import ogTrack from '../CHIEF BUTEE - OG.mp3';
import confessTrack from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import darkModeTrack from '../Dark Mode.mp3';
import macHagarTrack from '../Mac Hagar .mp3';
import fadedTrack from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import artistCover from '../1794694060126.jpg';
import { OfflineDownloadButton } from './enhancements.jsx';
import './sample-artist-profile.css';
import './sample-profile-cards.css';
import './sample-profile-refresh.css';

const profiles = [
  { id: 'chief-butee', name: 'Chief Butee', genres: 'Afrobeat', bio: 'Explore Chief Butee’s releases and music on Junubify.', songs: [
    { id: 'chief-butee-og', title: 'O.G.', genre: 'Afrobeat', album: 'Single', audioUrl: ogTrack },
    { id: 'chief-butee-confess', title: 'Confess', genre: 'Afrobeat', album: 'Single', audioUrl: confessTrack },
  ] },
  { id: 'yung-bwoy', name: 'Yung Bwoy', genres: 'Hip-Hop · Afrobeat', bio: 'Explore Yung Bwoy’s releases and music on Junubify.', songs: [
    { id: 'yung-bwoy-they-dont-want', title: 'They Don’t Want', genre: 'Hip-Hop / Afrobeat', album: 'Single', audioUrl: yungBwoyTrack, credits: [{ name: 'Dogg Hustle', role: 'Featured artist' }] },
  ] },
  { id: 'bbg', name: 'B.B.G', genres: 'South Sudan Music', bio: 'Explore B.B.G’s releases and music on Junubify.', songs: [
    { id: 'bbg-mac-hagar', title: 'Mac Hagar', genre: 'South Sudan Music', album: 'Single', audioUrl: macHagarTrack },
    { id: 'bbg-dark-mode', title: 'Dark Mode', genre: 'South Sudan Music', album: 'Single', audioUrl: darkModeTrack },
  ] },
  { id: 'dogg-hustle', name: 'Dogg Hustle', genres: 'South Sudan Music', bio: 'Explore Dogg Hustle’s release and music on Junubify.', songs: [
    { id: 'dogg-hustle-faded', title: 'Faded', genre: 'South Sudan Music', album: 'Single', audioUrl: fadedTrack },
  ] },
];
const allSongs = profiles.flatMap((profile) => profile.songs.map((song) => ({ ...song, artist: profile.name, artistId: profile.id, cover: artistCover })));
const timeLabel = (value) => `${Math.floor((Number(value) || 0) / 60)}:${String(Math.floor((Number(value) || 0) % 60)).padStart(2, '0')}`;

function readLiked() {
  try {
    const value = JSON.parse(localStorage.getItem('junubify-liked-tracks') || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

function readStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

function TrackRow({ song, liked, onToggleLike }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const track = { ...song, requiresSubscription: false };

  useEffect(() => {
    const stop = (event) => {
      if (event.detail !== song.id && audioRef.current) {
        audioRef.current.pause();
        setPlaying(false);
      }
    };
    window.addEventListener('junubify:profile-audio-playing', stop);
    return () => window.removeEventListener('junubify:profile-audio-playing', stop);
  }, [song.id]);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      window.dispatchEvent(new CustomEvent('junubify:profile-audio-playing', { detail: song.id }));
      audio.play().catch(() => setPlaying(false));
    } else audio.pause();
  };

  return <article className="sample-song-card profile-track-row">
    <img className="sample-artwork-image" src={artistCover} alt={`Cover art for ${song.title}`} loading="lazy" />
    <div className="sample-song-meta"><span className="sample-profile-label">{song.artist.toUpperCase()}</span><h3>{song.title}</h3><p>{song.artist} <span>· {song.genre}</span></p><small>{song.album}</small></div>
    <audio ref={audioRef} preload="metadata" src={song.audioUrl} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)} onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setCurrent(0); }} />
    <div className="profile-track-controls">
      <button className="profile-play-button" type="button" onClick={togglePlayback} aria-label={`${playing ? 'Pause' : 'Play'} ${song.title}`}>{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
      <div className="profile-track-timeline"><input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(current, duration || 1)} onChange={(event) => { if (audioRef.current) audioRef.current.currentTime = Number(event.target.value); }} aria-label={`Seek ${song.title}`} /><div><time>{timeLabel(current)}</time><time>{timeLabel(duration)}</time></div></div>
      <button className={`profile-icon-action ${liked ? 'is-liked' : ''}`} type="button" onClick={() => onToggleLike(song)} aria-label={liked ? `Unlike ${song.title}` : `Like ${song.title}`} aria-pressed={liked}><Heart size={18} fill={liked ? 'currentColor' : 'none'} /></button>
      <OfflineDownloadButton track={track} />
    </div>
  </article>;
}

function ArtistProfileDialog() {
  const [activeId, setActiveId] = useState(profiles[0].id);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [likedTracks, setLikedTracks] = useState(readLiked);
  const [followed, setFollowed] = useState(() => readStoredObject('junubify-followed-artists'));
  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const activeProfile = profiles.find((profile) => profile.id === activeId) || profiles[0];
  const searchResults = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return allSongs.filter((song) => `${song.title} ${song.artist} ${song.genre} ${song.album}`.toLowerCase().includes(needle));
  }, [query]);

  useEffect(() => {
    const onOpenProfile = (event) => {
      const nextId = profiles.some((profile) => profile.id === event.detail) ? event.detail : profiles[0].id;
      setActiveId(nextId);
      setOpen(true);
    };
    const onLikeUpdate = () => setLikedTracks(readLiked());
    window.addEventListener('junubify:open-artist-profile', onOpenProfile);
    window.addEventListener('junubify:profile-likes-updated', onLikeUpdate);
    return () => {
      window.removeEventListener('junubify:open-artist-profile', onOpenProfile);
      window.removeEventListener('junubify:profile-likes-updated', onLikeUpdate);
    };
  }, []);

  useEffect(() => {
    const artistParam = new URLSearchParams(window.location.search).get('artist');
    if (profiles.some((profile) => profile.id === artistParam)) {
      setActiveId(artistParam);
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setQuery('');
  }, [activeId, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    document.body.classList.add('sample-profile-open');
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('sample-profile-open');
    };
  }, [open]);

  const toggleLike = (song) => {
    const nextLiked = { ...readLiked() };
    const nextSnapshots = { ...readStoredObject('junubify-liked-track-snapshots') };
    if (nextLiked[song.id]) {
      delete nextLiked[song.id];
      delete nextSnapshots[song.id];
    } else {
      nextLiked[song.id] = true;
      nextSnapshots[song.id] = song;
    }
    try {
      localStorage.setItem('junubify-liked-tracks', JSON.stringify(nextLiked));
      localStorage.setItem('junubify-liked-track-snapshots', JSON.stringify(nextSnapshots));
    } catch { setNotice('Could not save your likes in browser storage.'); }
    setLikedTracks(nextLiked);
    window.dispatchEvent(new CustomEvent('junubify:profile-likes-updated', { detail: nextLiked }));
  };

  const toggleFollow = () => {
    const next = { ...followed, [activeProfile.id]: !followed[activeProfile.id] };
    try { localStorage.setItem('junubify-followed-artists', JSON.stringify(next)); } catch {}
    setFollowed(next);
  };

  const shareProfile = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('artist', activeProfile.id);
    try {
      if (navigator.share) await navigator.share({ title: `${activeProfile.name} · Junubify`, text: `Explore ${activeProfile.name} on Junubify.`, url: url.href });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        setNotice('Profile link copied.');
      } else setNotice(url.href);
    } catch { /* The share sheet was dismissed. */ }
  };

  const selectSearchResult = (song) => {
    setActiveId(song.artistId);
    setQuery('');
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  return <>
    <button className="sample-profile-launcher" onClick={() => { setActiveId(profiles[0].id); setOpen(true); }} aria-label="Open artist profiles"><Music2 size={16} /><span>Artists</span></button>
    {open && <div className="sample-profile-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section ref={dialogRef} tabIndex={-1} className="sample-profile-dialog artist-profile-redesign" role="dialog" aria-modal="true" aria-labelledby="sample-profile-name">
        <header className="sample-profile-topbar"><button className="profile-back-button" type="button" onClick={() => setOpen(false)} aria-label="Back to music"><ArrowLeft size={20}/></button><div><span className="sample-profile-label">JUNUBIFY · ARTIST</span><strong>{activeProfile.name}</strong></div><button type="button" className="sample-profile-icon-button" onClick={() => setOpen(false)} aria-label="Close artist profile"><X size={19}/></button></header>
        {notice && <p className="sample-profile-notice" role="status">{notice}</p>}
        <div className="sample-profile-scroll" ref={scrollRef}>
          <nav className="sample-artist-tabs" aria-label="Choose an artist">{profiles.map((profile) => <button key={profile.id} type="button" className={profile.id === activeId ? 'active' : ''} onClick={() => { setActiveId(profile.id); setNotice(''); }}>{profile.name}</button>)}</nav>
          <section className="artist-profile-banner" style={{ backgroundImage: `linear-gradient(0deg, rgba(6,12,10,.96) 0%, rgba(6,12,10,.48) 60%, rgba(6,12,10,.1)), url("${artistCover}")` }}>
            <div className="artist-profile-banner-copy"><span className="sample-profile-label"><BadgeCheck size={14}/> JUNUBIFY ARTIST</span><h1 id="sample-profile-name">{activeProfile.name}</h1><p><MapPin size={14}/> South Sudan <span>·</span> {activeProfile.genres}</p></div>
          </section>
          <div className="artist-profile-actions-bar"><div className="artist-profile-track-count"><Disc3 size={17}/><span>{activeProfile.songs.length} releases</span></div><button type="button" className={`artist-follow-button ${followed[activeProfile.id] ? 'following' : ''}`} onClick={toggleFollow}>{followed[activeProfile.id] ? 'Following' : 'Follow artist'}</button><button type="button" className="artist-shuffle-button" disabled={!activeProfile.songs.length} onClick={() => {
            const firstSong = activeProfile.songs[0];
            if (firstSong) window.dispatchEvent(new CustomEvent('junubify:play-track', { detail: firstSong.id }));
          }}><Shuffle size={17}/> Play music</button><button type="button" className="artist-share-button" onClick={shareProfile}><Share2 size={16}/> Share</button></div>
          <nav className="artist-profile-sections" aria-label="Artist sections"><a href="#sample-discography">Music</a><a href="#artist-about">About</a><a href="#artist-connect">Connect</a></nav>
          <section className="sample-profile-section artist-popular-section" id="sample-discography"><div className="sample-section-heading"><div><span className="sample-profile-label">POPULAR</span><h2><Disc3 size={20}/> Songs</h2></div><span>{activeProfile.songs.length} tracks</span></div>
            <label className="artist-catalog-search"><Search size={17}/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search all songs and artists" aria-label="Search all artist songs" /></label>
            {query.trim() && <div className="artist-search-results" aria-live="polite">{searchResults.length ? searchResults.map((song) => <button type="button" key={song.id} onClick={() => selectSearchResult(song)}><img src={artistCover} alt=""/><span><strong>{song.title}</strong><small>{song.artist} · {song.genre}</small></span><ArrowUpRight size={16}/></button>) : <p>No songs match “{query.trim()}”.</p>}</div>}
            <div className="artist-popular-list">{activeProfile.songs.map((song, index) => {
              const fullSong = allSongs.find((item) => item.id === song.id);
              return <div className="artist-ranked-song" key={song.id}><span className="artist-song-rank">{index + 1}</span><img className="artist-song-art" src={artistCover} alt=""/><TrackRow song={fullSong} liked={Boolean(likedTracks[song.id])} onToggleLike={toggleLike}/></div>;
            })}</div>
            {!activeProfile.songs.length && <p className="artist-empty-state">New releases will appear here.</p>}
          </section>
          <section className="sample-profile-section artist-about-section" id="artist-about"><span className="sample-profile-label">ABOUT</span><h2>About {activeProfile.name}</h2><p className="sample-profile-bio">{activeProfile.bio} Artist biography and professional details can be updated as more information becomes available.</p><div className="artist-fact-grid"><div><span>Location</span><strong>South Sudan</strong></div><div><span>Genres</span><strong>{activeProfile.genres}</strong></div><div><span>Releases</span><strong>{activeProfile.songs.length} songs</strong></div></div></section>
          <section className="sample-profile-section sample-profile-details" id="artist-connect"><div><span className="sample-profile-label">CONNECT</span><h2>Booking & artist information</h2></div><dl><div><dt>Artist</dt><dd>{activeProfile.name}</dd></div><div><dt>Booking</dt><dd><Mail size={14}/> Contact information</dd></div><div><dt>Management / press</dt><dd>Artist representative</dd></div><div><dt>Availability</dt><dd><CalendarDays size={14}/> Performance information</dd></div></dl><div className="sample-link-pills"><span><Instagram size={15}/> Instagram</span><span><Youtube size={15}/> YouTube</span><span><ExternalLink size={15}/> Press kit</span><span><ArrowUpRight size={15}/> New releases</span></div></section>
        </div>
      </section>
    </div>}
  </>;
}

const host = document.createElement('div');
host.id = 'junubify-sample-artist-profile';
document.body.appendChild(host);
createRoot(host).render(<ArtistProfileDialog/>);
