import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FileAudio, FolderOpen, Music2, Play, Trash2, X } from 'lucide-react';

const DB_NAME = 'junubify-local-music';
const STORE_NAME = 'tracks';
const AUDIO_EXTENSION = /\.(mp3|wav|m4a|ogg|aac|flac|opus|webm)$/i;

function openLocalMusicDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('Local music storage is not supported by this browser.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open local music storage.'));
  });
}

async function readLocalTracks() {
  const db = await openLocalMusicDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      db.close();
      resolve(request.result.sort((a, b) => a.title.localeCompare(b.title)));
    };
    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Could not read local music.'));
    };
  });
}

async function writeLocalTrack(track) {
  const db = await openLocalMusicDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(track);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error || new Error('Could not save this audio file.'));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('Could not save this audio file.'));
    };
  });
}

async function removeLocalTrack(id) {
  const db = await openLocalMusicDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error || new Error('Could not remove this song.'));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('Could not remove this song.'));
    };
  });
}

function makeTrackId() {
  return globalThis.crypto?.randomUUID?.()
    || `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function LocalMusicLibrary() {
  const [tracks, setTracks] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTrack, setActiveTrack] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const audioRef = useRef(null);
  const urlRef = useRef('');
  const fileInputRef = useRef(null);

  const refreshTracks = useCallback(async () => {
    try {
      setTracks(await readLocalTracks());
    } catch (error) {
      setMessage(error.message || 'Could not load music saved on this device.');
    }
  }, []);

  useEffect(() => {
    refreshTracks();
    return () => {
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [refreshTracks]);

  const addFiles = async (event) => {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';
    if (!files.length) return;
    setBusy(true);
    setMessage('');
    let added = 0;
    let skipped = 0;
    try {
      for (const file of files) {
        if (!file.type.startsWith('audio/') && !AUDIO_EXTENSION.test(file.name)) {
          skipped += 1;
          continue;
        }
        const title = file.name.replace(AUDIO_EXTENSION, '').trim() || 'Untitled audio';
        await writeLocalTrack({
          id: makeTrackId(),
          title,
          artist: 'On this device',
          blob: file,
          contentType: file.type || 'audio/mpeg',
          size: file.size,
          addedAt: Date.now(),
        });
        added += 1;
      }
      await refreshTracks();
      setMessage(added
        ? `${added} ${added === 1 ? 'song was' : 'songs were'} added to your local library${skipped ? ` · ${skipped} unsupported ${skipped === 1 ? 'file' : 'files'} skipped` : ''}.`
        : 'No supported audio files were selected.');
    } catch (error) {
      await refreshTracks();
      setMessage(error.message || 'Could not save the selected audio. Check available device storage.');
    } finally {
      setBusy(false);
    }
  };

  const playTrack = (track) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const nextUrl = URL.createObjectURL(track.blob);
    urlRef.current = nextUrl;
    setAudioUrl(nextUrl);
    setActiveTrack(track);
    if (audioRef.current) {
      audioRef.current.src = nextUrl;
      audioRef.current.play().catch(() => setMessage('Tap play in the audio controls to start this song.'));
    }
  };

  const deleteTrack = async (track) => {
    try {
      await removeLocalTrack(track.id);
      if (activeTrack?.id === track.id) {
        audioRef.current?.pause();
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = '';
        setAudioUrl('');
        setActiveTrack(null);
      }
      await refreshTracks();
      setMessage(`${track.title} was removed from your local library.`);
    } catch (error) {
      setMessage(error.message || 'Could not remove this song.');
    }
  };

  return <>
    <button className="local-music-launcher" type="button" onClick={() => { setIsOpen((open) => !open); void refreshTracks(); }} aria-expanded={isOpen} aria-label="Open music from this device">
      <FileAudio size={17} /><span>My music</span>{tracks.length > 0 && <b>{tracks.length}</b>}
    </button>
    {isOpen && <aside className="local-music-drawer" aria-label="Music from this device">
      <header>
        <div><span className="eyebrow">PRIVATE · ON THIS DEVICE</span><h2>Your music</h2></div>
        <button className="local-music-close" type="button" onClick={() => setIsOpen(false)} aria-label="Close local music"><X size={18} /></button>
      </header>
      <p className="local-music-note">Choose audio files stored on your phone. They stay in this browser on this device and are never uploaded.</p>
      <label className="local-music-picker">
        <FolderOpen size={17} />
        <span>{busy ? 'Adding music…' : 'Choose music files'}</span>
        <input ref={fileInputRef} type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac,.opus,.webm" multiple disabled={busy} onChange={addFiles} aria-label="Choose music files from this device" />
      </label>
      {message && <p className="local-music-message" role="status">{message}</p>}
      {tracks.length ? <ul className="local-music-list">{tracks.map((track) => <li className={activeTrack?.id === track.id ? 'is-active' : ''} key={track.id}>
        <span className="local-music-art"><Music2 size={18} /></span>
        <span className="local-music-meta"><strong>{track.title}</strong><small>{track.artist}</small></span>
        <button type="button" onClick={() => playTrack(track)} aria-label={`Play ${track.title}`}><Play size={16} fill="currentColor" /></button>
        <button type="button" onClick={() => void deleteTrack(track)} aria-label={`Remove ${track.title} from your local library`}><Trash2 size={16} /></button>
      </li>)}</ul> : <div className="local-music-empty"><Music2 size={27} /><b>No local songs yet</b><span>Choose audio files on your phone to start listening.</span></div>}
      {activeTrack && <section className="local-music-player" aria-label="Local music player">
        <span>NOW PLAYING</span><b>{activeTrack.title}</b>
        <audio ref={audioRef} src={audioUrl || undefined} controls preload="metadata" onError={() => setMessage('This audio format could not be played by your browser.')} />
      </section>}
    </aside>}
  </>;
}
