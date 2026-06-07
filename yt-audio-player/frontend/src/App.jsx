import { useEffect, useRef, useState } from 'react';
import { searchTracks, streamUrlFor } from './api.js';

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState(null);
  const audioRef = useRef(null);

  const current = currentIndex >= 0 ? queue[currentIndex] : null;

  async function handleSearch(event) {
    event.preventDefault();
    setError(null);
    try {
      setResults(await searchTracks(query));
    } catch (err) {
      setError(err.message);
    }
  }

  function playNow(track) {
    setQueue((prev) => {
      const next = [...prev, track];
      setCurrentIndex(next.length - 1);
      return next;
    });
  }

  function addToQueue(track) {
    setQueue((prev) => [...prev, track]);
  }

  function playAt(index) {
    if (index >= 0 && index < queue.length) setCurrentIndex(index);
  }

  function playNext() {
    playAt(currentIndex + 1);
  }

  function playPrevious() {
    playAt(currentIndex - 1);
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play();
    else audio.pause();
  }

  // Load and autoplay whenever the current track changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    audio.src = streamUrlFor(current.id);
    audio.play().catch(() => {});
  }, [current]);

  // Wire up lock-screen / notification media controls.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.channel,
      artwork: current.thumbnail ? [{ src: current.thumbnail, sizes: '320x180', type: 'image/jpeg' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => audioRef.current?.play());
    navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause());
    navigator.mediaSession.setActionHandler('previoustrack', playPrevious);
    navigator.mediaSession.setActionHandler('nexttrack', playNext);
  }, [current, currentIndex, queue]);

  return (
    <div className="app">
      <header>
        <h1>yt-audio-player</h1>
        <form onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search artist or song…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>
        {error && <p className="error">{error}</p>}
      </header>

      <main>
        <section className="results">
          <h2>Results</h2>
          <ul>
            {results.map((track) => (
              <li key={track.id}>
                {track.thumbnail && <img src={track.thumbnail} alt="" width={64} height={36} />}
                <div className="meta">
                  <strong>{track.title}</strong>
                  <span>{track.channel}</span>
                </div>
                <button onClick={() => playNow(track)}>Play</button>
                <button onClick={() => addToQueue(track)}>Queue</button>
              </li>
            ))}
          </ul>
        </section>

        <section className="queue">
          <h2>Queue</h2>
          <ul>
            {queue.map((track, index) => (
              <li key={`${track.id}-${index}`} className={index === currentIndex ? 'active' : ''}>
                <button onClick={() => playAt(index)}>{track.title}</button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="player">
        {current ? (
          <>
            <div className="meta">
              <strong>{current.title}</strong>
              <span>{current.channel}</span>
            </div>
            <div className="controls">
              <button onClick={playPrevious} disabled={currentIndex <= 0}>⏮</button>
              <button onClick={togglePlay}>{isPlaying ? '⏸' : '▶'}</button>
              <button onClick={playNext} disabled={currentIndex >= queue.length - 1}>⏭</button>
            </div>
          </>
        ) : (
          <span>Nothing playing</span>
        )}
        <audio
          ref={audioRef}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={playNext}
        />
      </footer>
    </div>
  );
}
