import bundledLetter from '../../content/letter.json';
import { validateLetter } from '../../shared/letter.js';

/**
 * Two ways to run this app:
 *  - Server mode (default; `pnpm dev` / `pnpm start`): letter + hearts talk to the Express API.
 *  - Static mode (GitHub Pages build, VITE_STATIC=true): the bundled letter is shown and
 *    hearts / studio drafts are kept in this browser's localStorage.
 */
export const STATIC_MODE = import.meta.env.VITE_STATIC === 'true';
const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

const STATS_KEY = 'mbc:stats:v1';
const DRAFT_KEY = 'mbc:draft:v1';

const emptyStats = () => ({ hearts: 0, opens: 0, firstOpenedAt: null, lastHeartAt: null });

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* private mode / storage disabled — ignore */
  }
}

function cleanStats(raw) {
  const base = emptyStats();
  if (!raw || typeof raw !== 'object') return base;
  return {
    hearts: Number.isFinite(raw.hearts) && raw.hearts >= 0 ? Math.floor(raw.hearts) : 0,
    opens: Number.isFinite(raw.opens) && raw.opens >= 0 ? Math.floor(raw.opens) : 0,
    firstOpenedAt: typeof raw.firstOpenedAt === 'string' ? raw.firstOpenedAt : null,
    lastHeartAt: typeof raw.lastHeartAt === 'string' ? raw.lastHeartAt : null,
  };
}

function readLocalStats() {
  return cleanStats(readJSON(STATS_KEY, null));
}

function readDraft() {
  const raw = readJSON(DRAFT_KEY, null);
  if (!raw) return null;
  const result = validateLetter(raw);
  return result.ok ? result.value : null;
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) },
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty / non-JSON response */
  }
  return { res, data };
}

export async function fetchLetter() {
  if (!STATIC_MODE) {
    try {
      const { res, data } = await apiFetch('/api/letter');
      if (res.ok && data?.letter) {
        return { letter: data.letter, stats: cleanStats(data.stats), mode: 'server' };
      }
    } catch {
      /* API asleep or offline — fall back to the bundled letter */
    }
    return { letter: bundledLetter, stats: emptyStats(), mode: 'offline' };
  }

  const draft = readDraft();
  return {
    letter: draft || bundledLetter,
    stats: readLocalStats(),
    mode: 'static',
  };
}

export async function recordOpen() {
  if (!STATIC_MODE) {
    try {
      const { res, data } = await apiFetch('/api/letter/open', { method: 'POST' });
      if (res.ok && data?.stats) return { stats: cleanStats(data.stats) };
    } catch {
      /* ignore */
    }
    return { stats: null };
  }
  const stats = readLocalStats();
  stats.opens += 1;
  if (!stats.firstOpenedAt) stats.firstOpenedAt = new Date().toISOString();
  writeJSON(STATS_KEY, stats);
  return { stats };
}

export async function sendHeart() {
  if (!STATIC_MODE) {
    try {
      const { res, data } = await apiFetch('/api/letter/heart', { method: 'POST' });
      if (res.ok && data?.stats) return { stats: cleanStats(data.stats) };
    } catch {
      /* ignore */
    }
    return { stats: null, error: true };
  }
  const stats = readLocalStats();
  stats.hearts += 1;
  stats.lastHeartAt = new Date().toISOString();
  writeJSON(STATS_KEY, stats);
  return { stats };
}

/**
 * @param {object} input raw editor state
 * @param {string} passphrase studio passphrase (only needed in server mode)
 */
export async function saveLetter(input, passphrase = '') {
  const result = validateLetter(input);
  if (!result.ok) return { ok: false, errors: result.errors };

  if (STATIC_MODE) {
    writeJSON(DRAFT_KEY, result.value);
    return { ok: true, letter: result.value, local: true };
  }

  try {
    const { res, data } = await apiFetch('/api/letter', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': passphrase,
      },
      body: JSON.stringify(result.value),
    });
    if (res.ok && data?.letter) return { ok: true, letter: data.letter, local: false };
    return { ok: false, errors: data?.errors || [data?.error || 'Could not save the letter.'] };
  } catch {
    return { ok: false, errors: ['Could not reach the server. Is it running?'] };
  }
}

export async function resetLetter(passphrase = '') {
  if (STATIC_MODE) {
    removeKey(DRAFT_KEY);
    const { letter } = await fetchLetter();
    return { ok: true, letter, local: true };
  }
  try {
    const { res, data } = await apiFetch('/api/letter', {
      method: 'DELETE',
      headers: { 'x-admin-key': passphrase },
    });
    if (res.ok && data?.letter) return { ok: true, letter: data.letter, local: false };
    return { ok: false, errors: [data?.error || 'Could not reset the letter.'] };
  } catch {
    return { ok: false, errors: ['Could not reach the server. Is it running?'] };
  }
}

export function hasLocalDraft() {
  return Boolean(readJSON(DRAFT_KEY, null));
}

export function draftToJSON(letter) {
  return JSON.stringify(letter, null, 2);
}
