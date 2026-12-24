import { useCallback, useEffect, useRef, useState } from 'react';
import Cover from './components/Cover.jsx';
import Letter from './components/Letter.jsx';
import Studio from './components/Studio.jsx';
import Starfield from './components/Starfield.jsx';
import MusicDock from './components/MusicDock.jsx';
import { HeartIcon } from './components/Icons.jsx';
import { fetchLetter, recordOpen, sendHeart } from './lib/api.js';
import { useMusic } from './hooks/useMusic.js';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js';

const readStudioHash = () =>
  typeof window !== 'undefined' && /^#\/?studio\/?$/i.test(window.location.hash);

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const music = useMusic();
  const playMusic = music.play;

  const [letter, setLetter] = useState(null);
  const [stats, setStats] = useState({ hearts: 0, opens: 0 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('cover');
  const [leaving, setLeaving] = useState(false);
  const [studio, setStudio] = useState(readStudioHash);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);
  const timers = useRef(new Set());

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  useEffect(() => {
    let alive = true;
    fetchLetter()
      .then(({ letter: nextLetter, stats: nextStats }) => {
        if (!alive) return;
        setLetter(nextLetter);
        setStats({ hearts: nextStats.hearts || 0, opens: nextStats.opens || 0 });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (letter?.recipient) document.title = `for ${letter.recipient} ♡`;
  }, [letter?.recipient]);

  useEffect(() => {
    const onHash = () => setStudio(readStudioHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openStudio = useCallback(() => {
    if (!readStudioHash()) window.location.hash = 'studio';
    setStudio(true);
    window.scrollTo({ top: 0 });
  }, []);

  const closeStudio = useCallback(() => {
    if (readStudioHash()) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    setStudio(false);
    window.scrollTo({ top: 0 });
  }, []);

  const enterLetter = useCallback(() => {
    setView('letter');
    setLeaving(false);
    window.scrollTo({ top: 0 });
    recordOpen()
      .then(({ stats: nextStats }) => {
        if (nextStats) {
          setStats((current) => ({
            hearts: nextStats.hearts ?? current.hearts,
            opens: nextStats.opens ?? current.opens,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleRead = useCallback(() => {
    if (leaving) return;
    // Called straight from the click so the browser lets the music start.
    playMusic();
    if (reducedMotion) {
      enterLetter();
      return;
    }
    setLeaving(true);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      enterLetter();
    }, 880);
    timers.current.add(timer);
  }, [leaving, playMusic, reducedMotion, enterLetter]);

  const handleReplay = useCallback(() => {
    setView('cover');
    setLeaving(false);
    window.scrollTo({ top: 0 });
  }, []);

  const handleHeart = useCallback(async () => {
    const result = await sendHeart();
    if (result.stats) {
      setStats((current) => ({ ...current, hearts: result.stats.hearts }));
      return;
    }
    if (result.error) {
      showToast("Couldn't reach the love jar — try again in a moment ♡");
    }
  }, [showToast]);

  const handleLetterChange = useCallback((nextLetter) => {
    setLetter(nextLetter);
  }, []);

  const ready = !loading && Boolean(letter);

  return (
    <>
      <Starfield />
      <MusicDock music={music} hidden={!ready || studio} />

      {!ready ? (
        <div className="splash" role="status" aria-live="polite">
          <div className="splash__heart">
            <HeartIcon />
          </div>
          <p>untying the ribbon…</p>
        </div>
      ) : studio ? (
        <Studio letter={letter} onLetterChange={handleLetterChange} onClose={closeStudio} />
      ) : view === 'cover' ? (
        <Cover letter={letter} leaving={leaving} onRead={handleRead} onReadMusic={playMusic} />
      ) : (
        <Letter
          letter={letter}
          stats={stats}
          onReplay={handleReplay}
          onHeart={handleHeart}
          onOpenStudio={openStudio}
        />
      )}

      <div className={`toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
