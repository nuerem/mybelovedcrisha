import { sticker } from '../lib/assets.js';
import { HeartIcon, SparkleIcon } from './Icons.jsx';

export default function Cover({ letter, leaving, onRead }) {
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
          </div>
        </div>

        <button type="button" className="read-btn" onClick={onRead} disabled={leaving}>
          <span className="read-btn__heart" aria-hidden="true">
            <HeartIcon />
          </span>
          <span className="read-btn__label">Read the letter</span>
          <span className="read-btn__arrow" aria-hidden="true">
            →
          </span>
        </button>

        <p className="cover__hint">
          <span aria-hidden="true">♫</span> best with sound on — there&apos;s a sweet instrumental waiting inside
        </p>
      </div>
    </main>
  );
}
