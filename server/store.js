import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLetter } from '../shared/letter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULT_DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'store.json');
export const DEFAULT_SEED_PATH = path.resolve(__dirname, '..', 'content', 'letter.json');

function emptyStats() {
  return { hearts: 0, opens: 0, firstOpenedAt: null, lastHeartAt: null };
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

/**
 * Tiny JSON-file store.
 * - `letter: null` means "use content/letter.json" (so editing the seed file works immediately).
 * - Saving through the API stores an override in the DB file.
 * - All mutations are serialized through a promise chain to avoid clobbering concurrent writes.
 */
export function createStore({ filePath = DEFAULT_DB_PATH, seedPath = DEFAULT_SEED_PATH } = {}) {
  let cache = null;
  let writeChain = Promise.resolve();

  async function readSeed() {
    const raw = await fs.readFile(seedPath, 'utf8');
    const result = validateLetter(JSON.parse(raw));
    if (!result.ok) {
      throw new Error(`Invalid seed letter at ${seedPath}: ${result.errors.join(' ')}`);
    }
    return result.value;
  }

  async function readData() {
    if (cache) return cache;
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      cache = {
        letter: parsed.letter && typeof parsed.letter === 'object' ? parsed.letter : null,
        stats: cleanStats(parsed.stats),
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      };
    } catch (err) {
      if (err && err.code !== 'ENOENT') {
        console.warn(`[store] could not read ${filePath}, starting fresh (${err.message})`);
      }
      cache = { letter: null, stats: emptyStats(), updatedAt: null };
    }
    return cache;
  }

  async function persist(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await fs.rename(tmp, filePath);
  }

  function mutate(fn) {
    const run = async () => {
      const data = await readData();
      const result = fn(data);
      data.updatedAt = new Date().toISOString();
      await persist(data);
      return result;
    };
    const next = writeChain.then(run, run);
    writeChain = next.catch(() => {});
    return next;
  }

  return {
    async getState() {
      const data = await readData();
      const letter = data.letter ?? (await readSeed());
      return { letter: structuredClone(letter), stats: { ...data.stats } };
    },

    async saveLetter(letter) {
      return mutate((data) => {
        data.letter = structuredClone(letter);
        return structuredClone(letter);
      });
    },

    async resetLetter() {
      return mutate((data) => {
        data.letter = null;
        return null;
      });
    },

    async addHeart() {
      return mutate((data) => {
        data.stats.hearts += 1;
        data.stats.lastHeartAt = new Date().toISOString();
        return { ...data.stats };
      });
    },

    async recordOpen() {
      return mutate((data) => {
        data.stats.opens += 1;
        if (!data.stats.firstOpenedAt) data.stats.firstOpenedAt = new Date().toISOString();
        return { ...data.stats };
      });
    },
  };
}
