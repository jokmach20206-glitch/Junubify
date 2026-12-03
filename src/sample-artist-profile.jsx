import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, BadgeCheck, CalendarDays, Disc3, ExternalLink, Instagram, Mail, MapPin, Music2, Play, Share2, X, Youtube } from 'lucide-react';
import yungBwoyTrack from '../Yung_Bwoy__They_Don’t_want__official_audio___ft_Dogg_Hustle(256k).mp3';
import ogTrack from '../CHIEF BUTEE - OG.mp3';
import confessTrack from '../BUTEE-CONFESS-PROD BY VAL SPARKS MASTER_1-compressed.mp3';
import darkModeTrack from '../Dark Mode.mp3';
import macHagarTrack from '../Mac Hagar .mp3';
import fadedTrack from '../Dogg_Hustle_Faded_official_lyrics_(256k)(1).mp3';
import artistCover from '../1794694060126.jpg';
import './sample-artist-profile.css';
import './sample-profile-cards.css';

const profiles = [
  {
    id: 'chief-butee', name: 'Chief Butee', initials: 'CB', genres: 'Afrobeat · South Sudan music',
    bio: 'Temporary demo profile for Chief Butee. Replace this introduction, location, genres, and professional details with information approved by the artist.',
    songs: [
      { title: 'O.G.', type: 'Single', genre: 'Afrobeat', audio: ogTrack, credit: 'Existing sample release; confirm metadata and rights before publication.' },
      { title: 'Confess', type: 'Release details to confirm', genre: 'Genre to confirm', audio: confessTrack, credit: 'Title inferred from supplied filename. Producer credit in filename: Val Sparks; confirm release credits and rights.' },
    ],
  },
  {
    id: 'yung-bwoy', name: 'Yung Bwoy', initials: 'YB', genres: 'Hip-Hop · Afrobeat',
    bio: 'Temporary demo profile for Yung Bwoy. Replace this introduction, location, genres, and professional details with information approved by the artist.',
    songs: [
      { title: 'They Don’t Want', type: 'Single', genre: 'Hip-Hop / Afrobeat', audio: yungBwoyTrack, credit: 'The supplied filename identifies Yung Bwoy and a Dogg Hustle feature; confirm full credits.' },
    ],
  },
  {
    id: 'bbg', name: 'B.B.G', initials: 'BBG', genres: 'Genre to confirm',
    bio: 'Temporary demo profile for B.B.G. Replace this introduction, location, genres, and professional details with information approved by the artist.',
    songs: [
      { title: 'Mac Hagar', type: 'Release details to confirm', genre: 'Genre to confirm', audio: macHagarTrack, credit: 'Assigned to B.B.G as specified by the project owner; confirm title, genre, and release credits.' },
      { title: 'Dark Mode', type: 'Release details to confirm', genre: 'Genre to confirm', audio: darkModeTrack, credit: 'Assigned to B.B.G as specified by the project owner; confirm title, genre, and release credits.' },
    ],
  },
];

function SampleArtwork({ song }) {
  return <img className="sample-artwork-image" src={artistCover} alt={`Sample cover art for ${song.title}`} loading="lazy" />;
}

function ArtistProfileDialog() {
  const [activeId, setActiveId] = useState(profiles[0].id);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const dialogRef = useRef(null);
  const activeProfile = profiles.find((profile) => profile.id === activeId) || profiles[0];

  useEffect(() => {
    const onOpenProfile = (event) => {
      const nextId = profiles.some((profile) => profile.id === event.detail) ? event.detail : profiles[0].id;
      setActiveId(nextId);
      setOpen(true);
    };
    window.addEventListener('junubify:open-artist-profile', onOpenProfile);
    return () => window.removeEventListener('junubify:open-artist-profile', onOpenProfile);
  }, []);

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
    const url = new URL(window.location.href);
    url.searchParams.set('artist', activeProfile.id);
    try {
      if (navigator.share) await navigator.share({ title: `${activeProfile.name} · Junubify`, text: `Explore the ${activeProfile.name} demo profile on Junubify.`, url: url.href });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        setNotice('Profile link copied.');
      } else setNotice(url.href);
    } catch { /* The share sheet was dismissed. */ }
  };

  return <>
    <button className="sample-profile-launcher" onClick={() => { setActiveId(profiles[0].id); setOpen(true); }} aria-label="Open artist profiles">
      <Music2 size={16} /><span>Artist profiles</span>
    </button>
    {open && <div className="sample-profile-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section ref={dialogRef} tabIndex={-1} className="sample-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="sample-profile-name">
        <header className="sample-profile-topbar">
          <div><span className="sample-profile-label">JUNUBIFY · ARTIST SPOTLIGHT</span><strong>Temporary demo artist profiles</strong></div>
          <button type="button" className="sample-profile-icon-button" onClick={() => setOpen(false)} aria-label="Close artist profile"><X size={19}/></button>
        </header>
        {notice && <p className="sample-profile-notice" role="status">{notice}</p>}
        <div className="sample-profile-scroll">
          <nav className="sample-artist-tabs" aria-label="Choose an artist">
            {profiles.map((profile) => <button key={profile.id} type="button" className={profile.id === activeId ? 'active' : ''} onClick={() => { setActiveId(profile.id); setNotice(''); }}>{profile.name}</button>)}
          </nav>
          <section className="sample-profile-hero">
            <img className="sample-artist-avatar-image" src={artistCover} alt={`${activeProfile.name} sample profile cover`} />
            <div className="sample-artist-intro">
              <span className="sample-profile-label"><BadgeCheck size={14}/> DEMO PROFILE · NOT VERIFIED</span>
              <h1 id="sample-profile-name">{activeProfile.name}</h1>
              <p><MapPin size={14}/> Location to confirm <span>·</span> {activeProfile.genres}</p>
              <div className="sample-profile-actions"><a href="#sample-discography"><Play size={15} fill="currentColor"/> Explore releases</a><button type="button" onClick={shareProfile}><Share2 size={15}/> Share profile</button></div>
            </div>
          </section>

          <section className="sample-profile-section">
            <span className="sample-profile-label">ABOUT THE ARTIST</span>
            <p className="sample-profile-bio">{activeProfile.bio}</p>
          </section>

          <section className="sample-profile-section" id="sample-discography">
            <div className="sample-section-heading"><div><span className="sample-profile-label">ARTIST CATALOG · TEMPORARY SAMPLES</span><h2><Disc3 size={20}/> Releases & songs</h2></div><span>{activeProfile.songs.length} tracks</span></div>
            <div className="sample-song-grid">{activeProfile.songs.map((song) => <article className="sample-song-card" key={song.title}>
              <SampleArtwork song={song}/>
              <div className="sample-song-meta"><span className="sample-profile-label">{activeProfile.name.toUpperCase()} · SAMPLE</span><h3>{song.title}</h3><p>{activeProfile.name} <span>· {song.genre}</span></p><small>{song.type}</small></div>
              <audio className="sample-audio-player" controls preload="none" src={song.audio} aria-label={`Play ${song.title} by ${activeProfile.name}`}>Your browser does not support audio playback.</audio>
              <p className="sample-song-credit">{song.credit}</p>
            </article>)}</div>
          </section>

          <section className="sample-profile-section sample-profile-details">
            <div><span className="sample-profile-label">PROFESSIONAL DETAILS</span><h2>Artist & booking information</h2></div>
            <dl>
              <div><dt>Artist name</dt><dd>{activeProfile.name} <small>(confirm official spelling)</small></dd></div>
              <div><dt>Based in</dt><dd>Location to confirm</dd></div>
              <div><dt>Genres</dt><dd>{activeProfile.genres} <small>(confirm)</small></dd></div>
              <div><dt>Booking</dt><dd><Mail size={14}/> Add verified booking email</dd></div>
              <div><dt>Management / press</dt><dd>Add representative and press contact</dd></div>
              <div><dt>Availability</dt><dd><CalendarDays size={14}/> Add confirmed availability</dd></div>
            </dl>
          </section>

          <section className="sample-profile-section sample-profile-follow">
            <div><span className="sample-profile-label">OFFICIAL LINKS</span><h2>Follow & connect</h2><p>Add artist-managed accounts and a press/EPK link after verification.</p></div>
            <div className="sample-link-pills"><span><Instagram size={15}/> Instagram · add official link</span><span><Youtube size={15}/> YouTube · add official link</span><span><ExternalLink size={15}/> Press kit · add verified link</span><span><ArrowUpRight size={15}/> New releases · confirm</span></div>
          </section>
          <footer className="sample-profile-footer"><BadgeCheck size={15}/> Demo content only. Confirm all release metadata, rights, credits, bios, contact details, and official links with each artist. The Dogg Hustle upload remains a separate catalog sample and is not assigned to these three artist profiles.</footer>
        </div>
      </section>
    </div>}
  </>;
}

const host = document.createElement('div');
host.id = 'junubify-sample-artist-profile';
document.body.appendChild(host);
createRoot(host).render(<ArtistProfileDialog/>);
