import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Music2 } from 'lucide-react';
import './artist-carousel.css';

const sampleItems = [
  { id: 'chief-butee', name: 'Chief Butee', imageUrl: '' },
  { id: 'yung-bwoy', name: 'Yung Bwoy', imageUrl: '' },
  { id: 'bbg', name: 'B.B.G', imageUrl: '' },
  { id: 'dogg-hustle', name: 'Dogg Hustle', imageUrl: '' },
];

function Avatar({ item }) {
  const [failed, setFailed] = useState(!item.imageUrl);
  return failed
    ? <span className="artist-carousel-fallback" aria-hidden="true"><Music2 size={30}/></span>
    : <img src={item.imageUrl} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

/** Reusable, touch-friendly artist carousel. `onSelect` overrides item-level selection. */
export default function ArtistCarousel({ title = 'Your favourite artists', items = sampleItems, onSelect }) {
  const trackRef = useRef(null);
  const scroll = (direction) => trackRef.current?.scrollBy({ left: direction * Math.max(240, trackRef.current.clientWidth * 0.72), behavior: 'smooth' });
  const select = (item) => {
    if (onSelect) onSelect(item);
    else if (item.onSelect) item.onSelect(item);
    else window.dispatchEvent(new CustomEvent('junubify:open-artist-profile', { detail: item.id }));
  };

  return <section className="artist-carousel-component" aria-label={title}>
    <header className="artist-carousel-heading"><h2>{title}</h2><div className="artist-carousel-controls">
      <button type="button" onClick={() => scroll(-1)} aria-label="Scroll artists left"><ChevronLeft size={19}/></button>
      <button type="button" onClick={() => scroll(1)} aria-label="Scroll artists right"><ChevronRight size={19}/></button>
    </div></header>
    <div className="artist-carousel-track" ref={trackRef} role="list" tabIndex={0} aria-label={`${title} carousel`}>
      {items.map((item) => <button className="artist-carousel-item" type="button" role="listitem" key={item.id} onClick={() => select(item)} aria-label={`View ${item.name} artist profile`}>
        <span className="artist-carousel-avatar"><Avatar item={item}/></span><span className="artist-carousel-name" title={item.name}>{item.name}</span>
      </button>)}
    </div>
  </section>;
}

export { sampleItems as sampleArtists };
