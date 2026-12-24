import { useCallback, useEffect, useRef, useState } from 'react';
import { asset, sticker } from '../lib/assets.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import { ArrowLeftIcon, HeartIcon, PencilIcon, SparkleIcon } from './Icons.jsx';

const BURST_CHARS = ['♡', '♥', '✧', '♡', '✦', '♡', '♥'];

export default function Letter({ letter, stats, onReplay, onHeart, onOpenStudio }) {
  const reducedMotion = usePrefersReducedMotion();
  const [started, setStarted] = useState(false);
  const [bursts, setBursts] = useState([]);
  const [heartBusy, setHeartBusy] = useState(false);
  const burstId = useRef(0);
  const timers = useRef(new Set());

  // Wait for the cursive fonts so "Crisha" never swaps mid-stroke, with a failsafe.
  useEffect(() => {
    if (reducedMotion) {
      setStarted(true);
      return undefined;
    }
    let alive = true;
    let delayTimer = null;
    const begin = () => {
      if (alive) setStarted(true);
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        delayTimer = window.setTimeout(begin, 120);
      }).catch(begin);
    } else {
      delayTimer = window.setTimeout(begin, 120);
    }
    const failsafe = window.setTimeout(begin, 1600);
    return () => {
      alive = false;
      window.clearTimeout(failsafe);
      if (delayTimer) window.clearTimeout(delayTimer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  const handleHeart = useCallback(async () => {
    if (heartBusy) return;
    setHeartBusy(true);

    if (!reducedMotion) {
      const base = ++burstId.current * 10;
      const items = BURST_CHARS.map((char, i) => ({
        id: `${base}-${i}`,
        char,
        left: 12 + Math.random() * 76,
        delay: i * 55,
        scale: 0.75 + Math.random() * 0.7,
        drift: Math.round(Math.random() * 50 - 25),
      }));
      setBursts((current) => [...current, ...items]);
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        setBursts((current) => current.filter((b) => !items.some((it) => it.id === b.id)));
      }, 1900);
      timers.current.add(timer);
    }

    try {
      await onHeart();
    } finally {
      // Small cooldown so the counter can't be spammed by double taps.
      const cool = window.setTimeout(() => {
        timers.current.delete(cool);
        setHeartBusy(false);
      }, 420);
      timers.current.add(cool);
    }
  }, [heartBusy, onHeart, reducedMotion]);

  const paragraphs = Array.isArray(letter.paragraphs) ? letter.paragraphs : [];
  const paperClass = `paper ${started ? 'is-writing' : 'is-waiting'}`;

  return (
    <div className="letter-view">
      <header className="letter-topbar">
        <button type="button" className="ghost-btn" onClick={onReplay}>
          <ArrowLeftIcon className="ghost-btn__icon" />
          <span>seal it back</span>
        </button>
        <p className="letter-topbar__note">
          for {letter.recipient}&rsquo;s eyes only <span aria-hidden="true">♡</span>
        </p>
      </header>

      <main className="letter-stage">
        <div className="letter-stage__deco" aria-hidden="true">
          <img className="sticker stage-sticker stage-sticker--cloud" src={sticker('cloud')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--moon" src={sticker('moon')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--star" src={sticker('star')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--bow" src={sticker('bow')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--heart" src={sticker('heart')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--sparkle-a" src={sticker('sparkle')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--sparkle-b" src={sticker('sparkle')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--snowglobe" src={sticker('snowglobe')} alt="" draggable="false" />
          <img className="sticker stage-sticker stage-sticker--snowman" src={sticker('snowman')} alt="" draggable="false" />
        </div>

        <article
          className={paperClass}
          aria-label={`A letter for ${letter.recipient}`}
          style={{
            '--paper-grain': `url("${asset('textures/paper-grain.svg')}")`,
            '--paper-mottle': `url("${asset('textures/paper-mottle.svg')}")`,
            '--paper-corner': `url("${asset('textures/paper-corner.svg')}")`,
          }}
        >
          <div className="paper__sheet" aria-hidden="true">
            <span className="paper__frame">
              <i className="paper__corner paper__corner--tl" />
              <i className="paper__corner paper__corner--tr" />
              <i className="paper__corner paper__corner--br" />
              <i className="paper__corner paper__corner--bl" />
            </span>
          </div>

          <span className="paper__tape paper__tape--top" aria-hidden="true" />
          <span className="paper__tape paper__tape--corner" aria-hidden="true" />
          <img className="paper__clip" src={sticker('paperclip')} alt="" aria-hidden="true" draggable="false" />

          <img
            className="sticker paper__bunny"
            src={sticker('bunny')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <img
            className="sticker paper__puppy"
            src={sticker('puppy')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <img
            className="sticker paper__star"
            src={sticker('star')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <img
            className="sticker paper__flower"
            src={sticker('flower')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />

          <div className="paper__inner">
            {letter.eyebrow ? (
              <p className="letter-eyebrow reveal" style={{ '--delay': '160ms' }}>
                <SparkleIcon className="letter-eyebrow__spark" />
                <span>{letter.eyebrow}</span>
                <SparkleIcon className="letter-eyebrow__spark" />
              </p>
            ) : null}

            <h1 className="written-name" aria-label={letter.recipient}>
              <span className="written-name__text">{letter.recipient}</span>
              <SparkleIcon className="written-name__spark" />
            </h1>

            <svg className="name-flourish" viewBox="0 0 300 36" aria-hidden="true">
              <path
                className="name-flourish__line"
                d="M12 21 C 54 6, 96 29, 142 16 C 178 6, 212 24, 258 13"
              />
              <path
                className="name-flourish__heart"
                d="M279 18 C 274.5 13.5, 268 13.5, 266 18 C 264 13.5, 257.5 13.5, 253 18 C 250.5 22.5, 258 28, 266 32 C 274 28, 281.5 22.5, 279 18 Z"
              />
            </svg>

            {letter.date ? (
              <p className="letter-date reveal" style={{ '--delay': '1840ms' }}>
                {letter.date}
              </p>
            ) : null}

            <div className="letter-body">
              {letter.kicker ? (
                <p className="letter-kicker reveal" style={{ '--delay': '1980ms' }}>
                  {letter.kicker}
                </p>
              ) : null}
              {paragraphs.map((text, index) => (
                <p
                  key={index}
                  className={`letter-p reveal${index === 0 ? ' letter-p--first' : ''}`}
                  style={{ '--delay': `${2120 + index * 130}ms` }}
                >
                  {text}
                </p>
              ))}
            </div>

            {(letter.closing || letter.signature) && (
              <div className="letter-signoff reveal" style={{ '--delay': `${2220 + paragraphs.length * 130}ms` }}>
                {letter.closing ? <p className="letter-closing">{letter.closing}</p> : null}
                {letter.signature ? <p className="letter-signature">{letter.signature}</p> : null}
              </div>
            )}

            {letter.ps ? (
              <aside className="letter-ps reveal" style={{ '--delay': `${2500 + paragraphs.length * 130}ms` }}>
                <span className="letter-ps__tape" aria-hidden="true" />
                <p>{letter.ps}</p>
              </aside>
            ) : null}
          </div>
        </article>

        <section className="love-note" aria-label="Send a little love">
          <img
            className="sticker love-note__reindeer"
            src={sticker('reindeer')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <img
            className="sticker love-note__cocoa"
            src={sticker('cocoa')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <p className="love-note__title">did this make you smile?</p>
          <div className="love-note__row">
            <button
              type="button"
              className={`heart-btn${heartBusy ? ' is-busy' : ''}`}
              onClick={handleHeart}
              disabled={heartBusy}
            >
              <HeartIcon className="heart-btn__icon" />
              <span>send a little love</span>
            </button>
            <p className="love-count" aria-live="polite">
              <strong>{stats.hearts || 0}</strong> {(stats.hearts || 0) === 1 ? 'love' : 'loves'} so far
            </p>
          </div>
          <div className="heart-burst" aria-hidden="true">
            {bursts.map((b) => (
              <span
                key={b.id}
                className="heart-burst__item"
                style={{
                  left: `${b.left}%`,
                  animationDelay: `${b.delay}ms`,
                  '--s': b.scale,
                  '--drift': `${b.drift}px`,
                }}
              >
                {b.char}
              </span>
            ))}
          </div>
        </section>

        <footer className="letter-footer">
          <span>
            made with <span className="letter-footer__heart">♥</span> just for {letter.recipient}
          </span>
          <button type="button" className="studio-link" onClick={onOpenStudio}>
            <PencilIcon className="studio-link__icon" />
            <span>studio</span>
          </button>
        </footer>
      </main>
    </div>
  );
}
