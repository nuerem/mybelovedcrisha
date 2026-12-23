import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { validateLetter } from '../shared/letter.js';

export const DEFAULT_ADMIN_KEY = 'mybeloved-crisha';

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function publicStats(stats) {
  return {
    hearts: stats.hearts ?? 0,
    opens: stats.opens ?? 0,
    firstOpenedAt: stats.firstOpenedAt ?? null,
    lastHeartAt: stats.lastHeartAt ?? null,
  };
}

/**
 * Build the Express app. Kept separate from server/index.js so tests can
 * inject a temporary store / dist folder.
 */
export function createApp({
  store,
  adminKey = process.env.ADMIN_KEY || DEFAULT_ADMIN_KEY,
  distDir = null,
} = {}) {
  if (!store) throw new Error('createApp requires a store');

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  const authorized = (req) => {
    const header = req.get('authorization') || '';
    const bearer = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
    const key = req.get('x-admin-key') || bearer;
    return safeEqual(key, adminKey);
  };

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, name: 'mybelovedcrisha', time: new Date().toISOString() });
  });

  app.get('/api/letter', async (req, res, next) => {
    try {
      const state = await store.getState();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ letter: state.letter, stats: publicStats(state.stats) });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/letter', async (req, res, next) => {
    if (!authorized(req)) {
      return res.status(401).json({ error: 'That passphrase is not quite right.' });
    }
    const result = validateLetter(req.body);
    if (!result.ok) {
      return res.status(400).json({ error: result.errors[0], errors: result.errors });
    }
    try {
      const saved = await store.saveLetter(result.value);
      res.json({ letter: saved, saved: true });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/letter', async (req, res, next) => {
    if (!authorized(req)) {
      return res.status(401).json({ error: 'That passphrase is not quite right.' });
    }
    try {
      await store.resetLetter();
      const state = await store.getState();
      res.json({ letter: state.letter, reset: true });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/letter/heart', async (req, res, next) => {
    try {
      const stats = await store.addHeart();
      res.json({ stats: publicStats(stats) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/letter/open', async (req, res, next) => {
    try {
      const stats = await store.recordOpen();
      res.json({ stats: publicStats(stats) });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Serve the built React app when it exists (production / `pnpm start`).
  const indexFile = distDir ? path.join(distDir, 'index.html') : null;
  if (indexFile && fs.existsSync(indexFile)) {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get(/.*/, (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(indexFile);
    });
  } else {
    app.get('/', (req, res) => {
      res
        .status(200)
        .type('html')
        .send(
          '<!doctype html><meta charset="utf-8"><title>mybelovedcrisha</title>' +
            '<body style="font-family:system-ui;background:#0a1630;color:#fff8ec;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center">' +
            '<div><h1>💌 API is running</h1><p>Run <code>pnpm build</code> to serve the React app from here, ' +
            'or use <code>pnpm dev</code> for the Vite dev server.</p></div></body>',
        );
    });
  }

  // JSON / body-parser + unexpected errors.
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body is not valid JSON.' });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' });
    }
    console.error('[server] unexpected error:', err);
    res.status(500).json({ error: 'Something went wrong on our side.' });
  });

  return app;
}
