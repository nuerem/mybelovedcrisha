import { sticker } from '../lib/assets.js';
import { HeartIcon, SparkleIcon } from './Icons.jsx';

export default function Cover({ letter, leaving, onRead, onReadMusic }) {
  const env = letter.envelope || {};
  const to = env.to || letter.recipient;
  const from = env.from || '';
  const headline = letter.headline || `My beloved ${letter.recipient}`;

  return (
    <main className={`cover${leaving ? ' is-leaving' : ''}`}>
      <div className="cover__deco" aria-hidden="true">
        <img className="sticker cover__sticker cover__sticker--star" src={sticker('star')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--heart" src={sticker('heart')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--bow" src={sticker('bow')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--cloud" src={sticker('cloud')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--flower" src={sticker('flower')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--moon" src={sticker('moon')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--envelope" src={sticker('envelope-mini')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--snowglobe" src={sticker('snowglobe')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--snowman" src={sticker('snowman')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--reindeer" src={sticker('reindeer')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--cocoa" src={sticker('cocoa')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--sparkle cover__sticker--sparkle-a" src={sticker('sparkle')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--sparkle cover__sticker--sparkle-b" src={sticker('sparkle')} alt="" draggable="false" />
        <img className="sticker cover__sticker cover__sticker--sparkle cover__sticker--sparkle-c" src={sticker('sparkle')} alt="" draggable="false" />
      </div>

      <div className="cover__content">
        <p className="cover__eyebrow">
          <SparkleIcon className="cover__eyebrow-spark" />
          <span>{letter.eyebrow || 'a little something made just for you'}</span>
          <SparkleIcon className="cover__eyebrow-spark" />
        </p>

        <h1 className="cover__title">{headline}</h1>
        <p className="cover__sub">a letter, sealed with love and a little too much navy blue</p>

        <div className="cover__stage">
          <img
            className="sticker cover__sticker cover__sticker--puppy"
            src={sticker('puppy')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <img
            className="sticker cover__sticker cover__sticker--bunny"
            src={sticker('bunny')}
            alt=""
            aria-hidden="true"
            draggable="false"
          />

          <div className="envelope-wrap" aria-hidden="true">
            <span className="envelope">
              <span className="envelope__back" />
              <span className="envelope__letter">
                <span className="envelope__letter-head">for you ♡</span>
                <span className="envelope__letter-line" />
                <span className="envelope__letter-line envelope__letter-line--short" />
                <span className="envelope__letter-line" />
                <span className="envelope__letter-line envelope__letter-line--short" />
              </span>
              <span className="envelope__pockets">
                <span className="envelope__pocket envelope__pocket--left" />
                <span className="envelope__pocket envelope__pocket--right" />
                <span className="envelope__pocket envelope__pocket--bottom" />
              </span>
              <span className="envelope__flap" />
              <span className="envelope__stamp">
                <HeartIcon className="envelope__stamp-heart" />
                <span className="envelope__stamp-text">xoxo</span>
              </span>
              <span className="envelope__postmark" />
              <span className="envelope__address">
                <span className="envelope__to">
                  <em>to</em> {to}
                </span>
                {from ? (
                  <span className="envelope__from">
                    <em>from</em> {from}
                  </span>
                ) : null}
              </span>
              <span className="envelope__seal">
                <HeartIcon className="envelope__seal-heart" />
              </span>
              <span className="envelope__tape" />
            </span>

            <img className="sticker envelope-wrap__mini" src={sticker('envelope-mini')} alt="" draggable="false" />

            <span className="envelope-sparks" aria-hidden="true">
              <i style={{ '--x': '-105px', '--y': '-64px', '--r': '-24deg', '--d': '40ms' }}>♡</i>
              <i style={{ '--x': '112px', '--y': '-70px', '--r': '20deg', '--d': '90ms' }}>✦</i>
              <i style={{ '--x': '-128px', '--y': '18px', '--r': '-12deg', '--d': '140ms' }}>✦</i>
              <i style={{ '--x': '130px', '--y': '22px', '--r': '16deg', '--d': '70ms' }}>♡</i>
              <i style={{ '--x': '-56px', '--y': '-108px', '--r': '14deg', '--d': '160ms' }}>✧</i>
              <i style={{ '--x': '58px', '--y': '-112px', '--r': '-18deg', '--d': '120ms' }}>♡</i>
              <i style={{ '--x': '-24px', '--y': '58px', '--r': '10deg', '--d': '190ms' }}>✦</i>
              <i style={{ '--x': '54px', '--y': '64px', '--r': '-8deg', '--d': '150ms' }}>✧</i>
            </span>
          </div>
        </div>

        <button
          type="button"
          className="read-btn"
          onClick={onRead}
          onPointerDown={(event) => {
            // Start the (already warmed-up) song on finger-down, before the click even fires.
            if (!leaving && (event.button === 0 || event.pointerType === 'touch')) onReadMusic?.();
          }}
          disabled={leaving}
        >
          <span className="read-btn__heart" aria-hidden="true">
            <HeartIcon />
          </span>
          <span className="read-btn__label">Read the letter</span>
          <span className="read-btn__arrow" aria-hidden="true">
            →
          </span>
        </button>

        <p className="cover__hint">
          <span aria-hidden="true">♫</span> best with sound on — the sweet instrumental starts the moment you open it
        </p>
      </div>
    </main>
  );
}
