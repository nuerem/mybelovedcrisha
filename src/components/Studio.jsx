import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STATIC_MODE,
  draftToJSON,
  hasLocalDraft,
  resetLetter,
  saveLetter,
} from '../lib/api.js';
import { ArrowLeftIcon, HeartIcon, SparkleIcon } from './Icons.jsx';

function letterToForm(letter) {
  return {
    recipient: letter.recipient || '',
    eyebrow: letter.eyebrow || '',
    headline: letter.headline || '',
    kicker: letter.kicker || '',
    date: letter.date || '',
    paragraphs: (letter.paragraphs || []).join('\n\n'),
    closing: letter.closing || '',
    signature: letter.signature || '',
    ps: letter.ps || '',
    envelopeTo: letter.envelope?.to || '',
    envelopeFrom: letter.envelope?.from || '',
    envelopeNote: letter.envelope?.note || '',
  };
}

function formToLetter(form) {
  return {
    recipient: form.recipient,
    eyebrow: form.eyebrow,
    headline: form.headline,
    kicker: form.kicker,
    date: form.date,
    paragraphs: form.paragraphs
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    closing: form.closing,
    signature: form.signature,
    ps: form.ps,
    envelope: {
      to: form.envelopeTo,
      from: form.envelopeFrom,
      note: form.envelopeNote,
    },
  };
}

export default function Studio({ letter, onLetterChange, onClose }) {
  const [form, setForm] = useState(() => letterToForm(letter));
  const [passphrase, setPassphrase] = useState('');
  const [status, setStatus] = useState(null); // { type: 'ok' | 'error' | 'saving' | 'info', message }
  const [saving, setSaving] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [draftExists, setDraftExists] = useState(() => STATIC_MODE && hasLocalDraft());
  const statusTimer = useRef(null);

  const draft = useMemo(() => formToLetter(form), [form]);
  const draftJSON = useMemo(() => draftToJSON(draft), [draft]);
  const paraCount = draft.paragraphs.length;
  const charCount = draft.paragraphs.reduce((sum, p) => sum + p.length, 0);

  const flash = useCallback((type, message, autoHide = false) => {
    setStatus({ type, message });
    if (statusTimer.current) window.clearTimeout(statusTimer.current);
    if (autoHide) {
      statusTimer.current = window.setTimeout(() => setStatus(null), 3600);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimer.current) window.clearTimeout(statusTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (status?.type === 'error' || status?.type === 'ok') setStatus(null);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setStatus({ type: 'saving', message: 'Sealing it up…' });
    const result = await saveLetter(draft, passphrase);
    setSaving(false);
    if (result.ok) {
      onLetterChange(result.letter);
      setForm(letterToForm(result.letter));
      if (result.local) {
        setDraftExists(true);
        flash('ok', 'Preview saved on this device ♡ — open “Back to the letter” to see it.');
      } else {
        flash('ok', 'Saved! Everyone who visits the site will see it now ♡');
      }
    } else {
      flash('error', result.errors.join(' '));
    }
  };

  const handleReset = async () => {
    if (saving) return;
    setSaving(true);
    setStatus({ type: 'saving', message: 'Putting the original letter back…' });
    const result = await resetLetter(passphrase);
    setSaving(false);
    setResetArmed(false);
    if (result.ok) {
      onLetterChange(result.letter);
      setForm(letterToForm(result.letter));
      if (result.local) setDraftExists(false);
      flash('ok', result.local ? 'Preview reset to the original letter ♡' : 'Letter reset to the original ♡');
    } else {
      flash('error', result.errors.join(' '));
    }
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draftJSON);
      } else {
        throw new Error('no clipboard');
      }
      flash('ok', 'Letter JSON copied to your clipboard ♡', true);
    } catch {
      flash('error', 'Could not copy automatically — open “Show letter JSON” below and copy it manually.');
    }
  };

  const handleDownload = () => {
    try {
      const blob = new Blob([`${draftJSON}\n`], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'letter.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      flash('ok', 'Downloaded letter.json ♡', true);
    } catch {
      flash('error', 'Could not download the file — copy the JSON below instead.');
    }
  };

  return (
    <main className="studio">
      <header className="studio__top">
        <button type="button" className="ghost-btn" onClick={onClose}>
          <ArrowLeftIcon className="ghost-btn__icon" />
          <span>back to the letter</span>
        </button>
        <span className={`studio__badge${STATIC_MODE ? ' is-static' : ''}`}>
          {STATIC_MODE ? 'GitHub Pages preview mode' : 'Connected to server'}
        </span>
      </header>

      <div className="studio__intro">
        <p className="studio__kicker">
          <SparkleIcon className="studio__kicker-spark" /> letter studio <SparkleIcon className="studio__kicker-spark" />
        </p>
        <h1 className="studio__title">Write the words</h1>
        <p className="studio__lead">
          Change anything below and save. The date is optional; paragraphs are separated by a blank line.
        </p>
      </div>

      <form className="studio-form" onSubmit={handleSave}>
        <section className="studio-card">
          <h2 className="studio-card__title">
            <span className="studio-card__num">01</span> The envelope &amp; cover
          </h2>
          <div className="studio-grid">
            <label className="field">
              <span className="field__label">Her name (written at the top of the letter)</span>
              <input
                className="field__input"
                type="text"
                value={form.recipient}
                onChange={update('recipient')}
                placeholder="Crisha"
                maxLength={60}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Headline on the cover</span>
              <input
                className="field__input"
                type="text"
                value={form.headline}
                onChange={update('headline')}
                placeholder="My beloved Crisha"
                maxLength={90}
              />
            </label>
            <label className="field field--wide">
              <span className="field__label">Tiny label above the headline</span>
              <input
                className="field__input"
                type="text"
                value={form.eyebrow}
                onChange={update('eyebrow')}
                placeholder="a little something made just for you"
                maxLength={120}
              />
            </label>
            <label className="field">
              <span className="field__label">Envelope — to</span>
              <input
                className="field__input"
                type="text"
                value={form.envelopeTo}
                onChange={update('envelopeTo')}
                placeholder="Crisha ♡"
                maxLength={90}
              />
            </label>
            <label className="field">
              <span className="field__label">Envelope — from</span>
              <input
                className="field__input"
                type="text"
                value={form.envelopeFrom}
                onChange={update('envelopeFrom')}
                placeholder="someone who adores you"
                maxLength={90}
              />
            </label>
          </div>
        </section>

        <section className="studio-card">
          <h2 className="studio-card__title">
            <span className="studio-card__num">02</span> The letter
          </h2>
          <div className="studio-grid">
            <label className="field">
              <span className="field__label">Opening line</span>
              <input
                className="field__input"
                type="text"
                value={form.kicker}
                onChange={update('kicker')}
                placeholder="My dearest Crisha,"
                maxLength={140}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Date line (optional)</span>
              <input
                className="field__input"
                type="text"
                value={form.date}
                onChange={update('date')}
                placeholder="December 2026"
                maxLength={60}
              />
            </label>
            <label className="field field--wide">
              <span className="field__label">Your message</span>
              <textarea
                className="field__input field__textarea"
                value={form.paragraphs}
                onChange={update('paragraphs')}
                rows={13}
                placeholder={'Write your first paragraph here…\n\nLeave a blank line between paragraphs.'}
                required
              />
              <span className="field__hint">
                {paraCount} {paraCount === 1 ? 'paragraph' : 'paragraphs'} · {charCount} / 15000 characters
              </span>
            </label>
            <label className="field">
              <span className="field__label">Sign-off</span>
              <input
                className="field__input"
                type="text"
                value={form.closing}
                onChange={update('closing')}
                placeholder="Always yours,"
                maxLength={80}
              />
            </label>
            <label className="field">
              <span className="field__label">Signature</span>
              <input
                className="field__input"
                type="text"
                value={form.signature}
                onChange={update('signature')}
                placeholder="your name"
                maxLength={80}
              />
            </label>
            <label className="field field--wide">
              <span className="field__label">P.S. (optional, shown on a little sticky note)</span>
              <input
                className="field__input"
                type="text"
                value={form.ps}
                onChange={update('ps')}
                placeholder="P.S. You're the best part of every single day. ♡"
                maxLength={500}
              />
            </label>
          </div>
        </section>

        <section className="studio-card studio-card--save">
          <h2 className="studio-card__title">
            <span className="studio-card__num">03</span> Save it
          </h2>

          {STATIC_MODE ? (
            <div className="studio-note">
              <p>
                <strong>This is the GitHub Pages version.</strong> It&rsquo;s a static site, so there&rsquo;s no
                server to save to from here. Your edits are kept as a private preview on this device only — feel
                free to try your words and see exactly how they look.
              </p>
              <p>
                To publish them for everyone, copy the JSON below and send it over (or edit{' '}
                <code>content/letter.json</code> in the repo). The love button and the music still work on the
                live site too — hearts are counted per device ♡
              </p>
            </div>
          ) : (
            <div className="studio-grid">
              <label className="field field--wide">
                <span className="field__label">Studio passphrase</span>
                <input
                  className="field__input"
                  type="password"
                  value={passphrase}
                  onChange={(event) => setPassphrase(event.target.value)}
                  placeholder="Enter the studio passphrase"
                  autoComplete="current-password"
                />
                <span className="field__hint">
                  Needed to save to the server. Local dev default: <code>mybeloved-crisha</code> unless{' '}
                  <code>ADMIN_KEY</code> is set.
                </span>
              </label>
            </div>
          )}

          <div className="studio-actions">
            <button type="submit" className="read-btn read-btn--small" disabled={saving}>
              <span className="read-btn__heart" aria-hidden="true">
                <HeartIcon />
              </span>
              <span className="read-btn__label">{saving ? 'Saving…' : STATIC_MODE ? 'Save preview' : 'Save letter'}</span>
            </button>

            {STATIC_MODE ? (
              <>
                <button type="button" className="soft-btn" onClick={handleCopy}>
                  Copy JSON
                </button>
                <button type="button" className="soft-btn" onClick={handleDownload}>
                  Download letter.json
                </button>
              </>
            ) : null}

            {!resetArmed ? (
              <button
                type="button"
                className="text-btn"
                onClick={() => setResetArmed(true)}
                disabled={saving || (STATIC_MODE && !draftExists)}
              >
                {STATIC_MODE ? 'Reset preview' : 'Reset to original'}
              </button>
            ) : (
              <span className="studio-confirm" role="group" aria-label="Confirm reset">
                <span>Really reset{STATIC_MODE ? ' your preview' : ' the saved letter'}?</span>
                <button type="button" className="soft-btn soft-btn--danger" onClick={handleReset} disabled={saving}>
                  Yes, reset
                </button>
                <button type="button" className="soft-btn" onClick={() => setResetArmed(false)}>
                  Cancel
                </button>
              </span>
            )}
          </div>

          {status ? (
            <p className={`studio-status studio-status--${status.type}`} role="status" aria-live="polite">
              {status.message}
            </p>
          ) : (
            <p className="studio-status studio-status--idle" role="status" aria-live="polite">
              {STATIC_MODE
                ? 'Tip: “Copy JSON” copies the exact letter content you see in the preview.'
                : 'Changes go live as soon as you save.'}
            </p>
          )}

          {STATIC_MODE ? (
            <details className="studio-json">
              <summary>Show letter JSON</summary>
              <pre>{draftJSON}</pre>
            </details>
          ) : null}
        </section>
      </form>

      <footer className="studio__foot">
        <button type="button" className="ghost-btn" onClick={onClose}>
          <ArrowLeftIcon className="ghost-btn__icon" />
          <span>back to the site</span>
        </button>
      </footer>
    </main>
  );
}
