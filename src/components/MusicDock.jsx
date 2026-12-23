import { MUSIC_SHORT_TITLE, MUSIC_TITLE } from '../hooks/useMusic.js';
import { PlayIcon } from './Icons.jsx';

export default function MusicDock({ music, hidden = false }) {
  const { hostRef, status, error, isPlaying, toggle } = music;
  const failed = status === 'error';
  const loading = status === 'loading';

  return (
    <>
      <div ref={hostRef} className="music-host" aria-hidden="true" />
      <button
        type="button"
        className={`music-pill${isPlaying ? ' is-playing' : ''}${failed ? ' is-error' : ''}${hidden ? ' is-hidden' : ''}`}
        onClick={toggle}
        disabled={failed}
        aria-pressed={isPlaying}
        aria-label={
          failed
            ? 'Background music is unavailable'
            : isPlaying
              ? 'Pause background music'
              : 'Play background music'
        }
        title={
          failed
            ? error || 'Background music is unavailable right now.'
            : `${MUSIC_TITLE} — ${isPlaying ? 'click to pause' : 'click to play'}`
        }
      >
        <span className="music-pill__icon" aria-hidden="true">
          {failed ? (
            <span className="music-pill__muted">♪</span>
          ) : loading ? (
            <span className="music-pill__spinner" />
          ) : isPlaying ? (
            <span className="eq">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <PlayIcon />
          )}
        </span>
        <span className="music-pill__text">{failed ? 'music unavailable' : MUSIC_SHORT_TITLE}</span>
        {isPlaying ? <span className="music-pill__on">on</span> : null}
      </button>
    </>
  );
}
