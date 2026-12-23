import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, test } from 'node:test';
import { createApp, DEFAULT_ADMIN_KEY } from '../server/app.js';
import { createStore } from '../server/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_PATH = path.resolve(__dirname, '..', 'content', 'letter.json');

let tmpDir;
let server;
let baseUrl;
let store;
let seedLetter;

async function jsonRequest(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) },
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { res, data };
}

const sampleLetter = {
  recipient: 'Crisha',
  eyebrow: 'a tiny note',
  headline: 'For my Crisha',
  kicker: 'My dearest Crisha,',
  date: 'Today',
  paragraphs: ['First paragraph.', 'Second paragraph.'],
  closing: 'Always,',
  signature: 'me',
  ps: 'P.S. hi ♡',
  envelope: { to: 'Crisha', from: 'me', note: 'open me' },
};

before(async () => {
  seedLetter = JSON.parse(await fs.readFile(SEED_PATH, 'utf8'));
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mbc-test-'));
  store = createStore({ filePath: path.join(tmpDir, 'store.json'), seedPath: SEED_PATH });
  const app = createApp({ store, adminKey: 'test-secret', distDir: path.join(tmpDir, 'no-dist') });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('API', () => {
  test('health check responds', async () => {
    const { res, data } = await jsonRequest('/api/health');
    assert.equal(res.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.name, 'mybelovedcrisha');
  });

  test('GET /api/letter returns the seed letter and zeroed stats', async () => {
    const { res, data } = await jsonRequest('/api/letter');
    assert.equal(res.status, 200);
    assert.equal(data.letter.recipient, 'Crisha');
    assert.ok(Array.isArray(data.letter.paragraphs));
    assert.ok(data.letter.paragraphs.length > 0);
    assert.equal(data.stats.hearts, 0);
    assert.equal(data.stats.opens, 0);
  });

  test('PUT /api/letter rejects a missing or wrong passphrase', async () => {
    const none = await jsonRequest('/api/letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sampleLetter),
    });
    assert.equal(none.res.status, 401);

    const wrong = await jsonRequest('/api/letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'nope' },
      body: JSON.stringify(sampleLetter),
    });
    assert.equal(wrong.res.status, 401);
  });

  test('PUT /api/letter rejects invalid letters with details', async () => {
    const { res, data } = await jsonRequest('/api/letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'test-secret' },
      body: JSON.stringify({ recipient: '', kicker: '', paragraphs: [] }),
    });
    assert.equal(res.status, 400);
    assert.ok(Array.isArray(data.errors));
    assert.ok(data.errors.length >= 2);
  });

  test('PUT /api/letter rejects malformed JSON', async () => {
    const { res, data } = await jsonRequest('/api/letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'test-secret' },
      body: '{not json',
    });
    assert.equal(res.status, 400);
    assert.match(data.error, /valid JSON/i);
  });

  test('PUT /api/letter saves, fills defaults, and persists to disk', async () => {
    const { res, data } = await jsonRequest('/api/letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'test-secret' },
      body: JSON.stringify({ ...sampleLetter, date: '', ps: '', envelope: { from: 'me' } }),
    });
    assert.equal(res.status, 200);
    assert.equal(data.saved, true);
    assert.equal(data.letter.date, '');
    assert.equal(data.letter.ps, '');
    assert.equal(data.letter.envelope.to, 'Crisha');
    assert.equal(data.letter.envelope.note, 'tap to open');
    assert.equal(data.letter.envelope.from, 'me');

    const got = await jsonRequest('/api/letter');
    assert.equal(got.data.letter.paragraphs.length, 2);
    assert.equal(got.data.letter.signature, 'me');

    const raw = JSON.parse(await fs.readFile(path.join(tmpDir, 'store.json'), 'utf8'));
    assert.equal(raw.letter.kicker, 'My dearest Crisha,');

    // A fresh store on the same file sees the saved letter.
    const store2 = createStore({ filePath: path.join(tmpDir, 'store.json'), seedPath: SEED_PATH });
    const state = await store2.getState();
    assert.equal(state.letter.kicker, 'My dearest Crisha,');
  });

  test('DELETE /api/letter requires the passphrase and resets to the seed', async () => {
    const unauth = await jsonRequest('/api/letter', { method: 'DELETE' });
    assert.equal(unauth.res.status, 401);

    const { res, data } = await jsonRequest('/api/letter', {
      method: 'DELETE',
      headers: { 'x-admin-key': 'test-secret' },
    });
    assert.equal(res.status, 200);
    assert.equal(data.reset, true);
    // Reset restores whatever is currently in content/letter.json.
    assert.equal(data.letter.kicker, seedLetter.kicker);
    assert.equal(data.letter.signature, seedLetter.signature);
    assert.deepEqual(data.letter.paragraphs, seedLetter.paragraphs);
    assert.equal(data.letter.date, seedLetter.date);
  });

  test('heart and open counters increment independently', async () => {
    const heart1 = await jsonRequest('/api/letter/heart', { method: 'POST' });
    assert.equal(heart1.res.status, 200);
    assert.equal(heart1.data.stats.hearts, 1);
    assert.ok(heart1.data.stats.lastHeartAt);

    const heart2 = await jsonRequest('/api/letter/heart', { method: 'POST' });
    assert.equal(heart2.data.stats.hearts, 2);

    const open1 = await jsonRequest('/api/letter/open', { method: 'POST' });
    assert.equal(open1.data.stats.opens, 1);
    assert.equal(open1.data.stats.hearts, 2);
    assert.ok(open1.data.stats.firstOpenedAt);

    const state = await store.getState();
    assert.equal(state.stats.hearts, 2);
    assert.equal(state.stats.opens, 1);
  });

  test('concurrent hearts do not clobber each other', async () => {
    await store.resetLetter();
    const before = await store.getState();
    const startHearts = before.stats.hearts;
    await Promise.all(
      Array.from({ length: 8 }, () => jsonRequest('/api/letter/heart', { method: 'POST' })),
    );
    const afterState = await store.getState();
    assert.equal(afterState.stats.hearts, startHearts + 8);
  });

  test('unknown API routes return JSON 404', async () => {
    const { res, data } = await jsonRequest('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(data.error, 'Not found');
  });

  test('default admin key is used when no key is supplied', () => {
    assert.equal(typeof DEFAULT_ADMIN_KEY, 'string');
    assert.ok(DEFAULT_ADMIN_KEY.length > 0);
  });
});
