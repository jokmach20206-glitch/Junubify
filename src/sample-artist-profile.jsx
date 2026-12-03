import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, BadgeCheck, CalendarDays, Disc3, ExternalLink, Instagram, Mail, MapPin, Music2, Play, Share2, X, Youtube } from 'lucide-react';
import yungBwoyTrack from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import ogTrack from '../CHIEF BUTEE - OG.mp3';
import fadedTrack from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import darkModeTrack from '../Dark Mode.mp3';
import macHagarTrack from '../Mac Hagar .mp3';
import './sample-artist-profile.css';

const songs = [
  { title: 'They Don’t Want', artist: 'Yung Bwoy · feat. Dogg Hustle', type: 'Single', genre: 'Hip-Hop / Afrobeat', audio: yungBwoyTrack, art: 'they-dont-want', alt: 'Illustrative They Don’t Want single cover, designed for the Junubify demo', credit: 'Artist and feature credit taken from the supplied filename; confirm before publication.' },
  { title: 'O.G.', artist: 'Chief Butee', type: 'Single', genre: 'Afrobeat', audio: ogTrack, art: 'og', alt: 'O.G. single artwork for Chief Butee', credit: 'Artist and title taken from the supplied filename; confirm release details.' },
  { title: 'Faded', artist: 'Dogg Hustle', type: 'Single', genre: 'Genre to confirm', audio: fadedTrack, art: 'faded', alt: 'Illustrative Faded single cover, designed for the Junubify demo', credit: 'Artist and title inferred from the supplied filename; confirm before publication.' },
  { title: 'Dark Mode', artist: 'Artist credit to confirm', type: 'Release details to confirm', genre: 'Genre to confirm', audio: darkModeTrack, art: 'og', alt: 'Temporary artwork for the Dark Mode audio sample', credit: 'The supplied filename does not identify an artist or release type.' },
  { title: 'Mac Hagar', artist: 'Artist / title credit to confirm', type: 'Release details to confirm', genre: 'Genre to confirm', audio: macHagarTrack, art: 'they-dont-want', alt: 'Temporary artwork for the Mac Hagar audio sample', credit: 'The supplied filename is ambiguous; confirm artist and title.' },
];

function SampleArtwork({ song }) {
  return <div className={`sample-artwork ${song.art}`} role="img" aria-label={song.alt}>
    <span className="sample-artwork-kicker">JUNUBIFY · TEMP SAMPLE</span>
    <strong>{song.title}</strong>
    <span>{song.artist}</span>
    <i aria-hidden="true">♫</i>
  </div>;
}

function SampleArtistProfile() {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const dialogRef = useRef(null);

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

  const shareProfile = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: 'Yung Bwoy · Junubify', text: 'Explore this demo artist profile and temporary sample catalog on Junubify.', url });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setNotice('Profile link copied.');
      } else setNotice(url);
    } catch { /* The share sheet was dismissed. */ }
  };

  return <>
    <button className="sample-profile-launcher" onClick={() => setOpen(true)} aria-label="Open Yung Bwoy sample artist profile">
      <Music2 size={16} /><span>Artist profile</span>
    </button>
    {open && <div className="sample-profile-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section ref={dialogRef} tabIndex={-1} className="sample-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="sample-profile-name">
        <header className="sample-profile-topbar">
          <div><span className="sample-profile-label">JUNUBIFY · ARTIST SPOTLIGHT</span><strong>Temporary demo profile</strong></div>
          <button type="button" className="sample-profile-icon-button" onClick={() => setOpen(false)} aria-label="Close artist profile"><X size={19}/></button>
        </header>
        {notice && <p className="sample-profile-notice" role="status">{notice}</p>}
        <div className="sample-profile-scroll">
          <section className="sample-profile-hero">
            <div className="sample-artist-avatar" aria-hidden="true">YB<span>♪</span></div>
            <div className="sample-artist-intro">
              <span className="sample-profile-label"><BadgeCheck size={14}/> DEMO PROFILE · NOT VERIFIED</span>
              <h1 id="sample-profile-name">Yung Bwoy</h1>
              <p><MapPin size={14}/> Juba, South Sudan <span>·</span> Hip-Hop / Afrobeat <small>(sample details—confirm)</small></p>
              <div className="sample-profile-actions"><a href="#sample-discography"><Play size={15} fill="currentColor"/> Explore releases</a><button type="button" onClick={shareProfile}><Share2 size={15}/> Share profile</button></div>
            </div>
          </section>

          <section className="sample-profile-section">
            <span className="sample-profile-label">ABOUT THE ARTIST</span>
            <p className="sample-profile-bio">This is a temporary Junubify demo profile created around the supplied Yung Bwoy audio upload. Biography, location, genres, credits, and all professional details are placeholders or filename-derived and need confirmation from the artist before public release.</p>
          </section>

          <section className="sample-profile-section" id="sample-discography">
            <div className="sample-section-heading"><div><span className="sample-profile-label">SUPPLIED AUDIO · TEMPORARY CATALOG SAMPLES</span><h2><Disc3 size={20}/> Releases & uploads</h2></div><span>{songs.length} sample tracks</span></div>
            <div className="sample-song-grid">{songs.map((song, index) => <article className="sample-song-card" key={song.title}>
              <SampleArtwork song={song}/>
              <div className="sample-song-meta"><span className="sample-profile-label">{index === 0 ? 'YUNG BWOY FEATURE' : 'TEMPORARY CATALOG SAMPLE'}</span><h3>{song.title}</h3><p>{song.artist} <span>· {song.genre}</span></p><small>{song.type}</small></div>
              <audio className="sample-audio-player" controls preload="none" src={song.audio} aria-label={`Play ${song.title}`}>Your browser does not support audio playback.</audio>
              <p className="sample-song-credit">{song.credit}</p>
            </article>)}</div>
            <p className="sample-profile-caveat">These are local demo assets supplied in the repository. This temporary catalog placement is not a claim that every sample belongs to Yung Bwoy. Confirm artist names, titles, genres, release dates, artwork, rights, and credits before publishing.</p>
          </section>

          <section className="sample-profile-section sample-profile-details">
            <div><span className="sample-profile-label">PROFESSIONAL DETAILS</span><h2>Artist & booking information</h2></div>
            <dl>
              <div><dt>Artist name</dt><dd>Yung Bwoy <small>(confirm official spelling)</small></dd></div>
              <div><dt>Based in</dt><dd>Juba, South Sudan <small>(sample—confirm)</small></dd></div>
              <div><dt>Genres</dt><dd>Hip-Hop · Afrobeat <small>(sample—confirm)</small></dd></div>
              <div><dt>Booking</dt><dd><Mail size={14}/> Add verified booking email</dd></div>
              <div><dt>Management / press</dt><dd>Add representative and press contact</dd></div>
              <div><dt>Availability</dt><dd><CalendarDays size={14}/> Add confirmed availability</dd></div>
            </dl>
          </section>

          <section className="sample-profile-section sample-profile-follow">
            <div><span className="sample-profile-label">OFFICIAL LINKS</span><h2>Follow & connect</h2><p>Add artist-managed accounts and a press/EPK link after verification.</p></div>
            <div className="sample-link-pills"><span><Instagram size={15}/> Instagram · add official link</span><span><Youtube size={15}/> YouTube · add official link</span><span><ExternalLink size={15}/> Press kit · add verified link</span><span><ArrowUpRight size={15}/> New releases · confirm</span></div>
          </section>
          <footer className="sample-profile-footer"><BadgeCheck size={15}/> Demo content only. Artist identity, biography, credits, release details, rights, contacts, and social links require confirmation. Remove this temporary profile and sample catalog when the project is ready.</footer>
        </div>
      </section>
    </div>}
  </>;
}

const host = document.createElement('div');
host.id = 'junubify-sample-artist-profile';
document.body.appendChild(host);
createRoot(host).render(<SampleArtistProfile/>);
