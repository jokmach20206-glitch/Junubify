import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, ChevronDown, Heart, ListMusic, Music2, Pause, Play, Share2 } from 'lucide-react';
import './listening-details.css';

const formatTime = (value) => {
  const seconds = Number.isFinite(value) ? Math.floor(value) : 0;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export default function ListeningDetails({
  track,
  isPlaying,
  isLiked,
  currentTime,
  duration,
  canPlayPrevious,
  canPlayNext,
  onTogglePlayback,
  onSeek,
  onPrevious,
  onNext,
  onLike,
  onShare,
  onOpenArtistStudio,
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('details-open');
    return () => { document.removeEventListener('keydown', closeOnEscape); document.body.classList.remove('details-open'); };
  }, [open]);

  if (!track) return null;
  const maxDuration = track.requiresSubscription ? Math.min(duration || 20, 20) : duration || 1;

  return <>
    <div id="junubify-listening-details">
      <button className="details-trigger" type="button" onClick={() => setOpen(true)} aria-label="Open track details" aria-haspopup="dialog">
        <ListMusic size={17} /><span>Track details</span>
      </button>
    </div>
    {open && <div className="details-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="details-sheet" role="dialog" aria-modal="true" aria-label={`${track.title} track details`}>
        <header className="details-header">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close track details"><ChevronDown size={22} /></button>
          <span>NOW PLAYING</span>
          <button type="button" onClick={onShare} aria-label="Share this track"><Share2 size={19} /></button>
        </header>
        <div className="details-content">
          <div className="details-track-hero">
            {track.cover ? <img src={track.cover} alt={`${track.title} cover art`} /> : <div className="details-art-placeholder"><Music2 size={54} /></div>}
            <div className="details-track-copy"><span className="details-eyebrow">JUNUBIFY • TRACK</span><h1>{track.title}</h1><p>{track.artist || 'Independent artist'}</p></div>
            <button className={`details-like ${isLiked ? 'liked' : ''}`} type="button" onClick={onLike} aria-label={isLiked ? 'Unlike this song' : 'Like this song'} aria-pressed={isLiked}><Heart size={21} fill={isLiked ? 'currentColor' : 'none'} /></button>
          </div>
          <div className="details-timeline">
            <input aria-label="Seek track" type="range" min="0" max={maxDuration} step="1" value={Math.min(currentTime, maxDuration)} onChange={onSeek} />
            <div><span>{formatTime(currentTime)}</span><span>{formatTime(track.requiresSubscription ? 20 : duration)}</span></div>
          </div>
          <div className="details-controls">
            <button type="button" onClick={onPrevious} aria-label="Previous track" disabled={!canPlayPrevious}><ArrowLeft size={23} /></button>
            <button className="details-main-play" type="button" onClick={onTogglePlayback} aria-label={isPlaying ? 'Pause' : 'Play'}>{isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}</button>
            <button type="button" onClick={onNext} aria-label="Next track" disabled={!canPlayNext}><ArrowRight size={23} /></button>
          </div>
          <section className="details-card lyrics-card">
            <div className="details-card-heading"><div><span className="details-eyebrow">SING ALONG</span><h2>Lyrics</h2></div><Music2 size={20} /></div>
            <p className="details-empty">{track.lyrics || 'Lyrics haven’t been added for this track yet.'}</p>
            <button className="details-text-action" type="button" onClick={() => { onOpenArtistStudio(); setOpen(false); }}>Are you the artist? Submit track details <ArrowRight size={15} /></button>
          </section>
          <section className="details-card artist-card">
            <span className="details-eyebrow">ABOUT THE ARTIST</span>
            <div className="artist-detail-row"><div className="artist-avatar"><Music2 size={23} /></div><div><h2>{track.artist || 'Independent artist'}</h2><p>{track.artistBio || 'Discover more music from this artist on Junubify.'}</p></div><BadgeCheck size={19} className="artist-check" /></div>
            <button className="details-outline-action" type="button" onClick={() => { onOpenArtistStudio(); setOpen(false); }}>Artist information <ArrowRight size={15} /></button>
          </section>
          <section className="details-card credits-card">
            <div className="details-card-heading"><div><span className="details-eyebrow">THE PEOPLE BEHIND THE MUSIC</span><h2>Credits</h2></div></div>
            <div className="credit-detail"><span>{track.artist || 'Artist'}</span><small>Main artist</small></div>
            {Array.isArray(track.credits) && track.credits.map((credit, index) => <div className="credit-detail" key={`${credit.name}-${index}`}><span>{credit.name}</span><small>{credit.role}</small></div>)}
            <p className="credits-note">Additional songwriter and production credits will appear here when provided by the artist.</p>
          </section>
        </div>
      </section>
    </div>}
  </>;
}

