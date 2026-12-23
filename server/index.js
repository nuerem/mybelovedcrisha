import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp, DEFAULT_ADMIN_KEY } from './app.js';
import { createStore } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 8787;
const distDir = process.env.DIST_DIR || path.resolve(__dirname, '..', 'dist');

const store = createStore();
const app = createApp({ store, distDir });

const server = app.listen(port, () => {
  const lines = [
    '',
    '  💌  mybelovedcrisha is running',
    `      → http://localhost:${port}`,
    `      → API: http://localhost:${port}/api/letter`,
  ];
  if (!process.env.ADMIN_KEY) {
    lines.push(`      → studio passphrase (dev default): ${DEFAULT_ADMIN_KEY}`);
    lines.push('        set ADMIN_KEY in production to change it');
  }
  lines.push('');
  console.log(lines.join('\n'));
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
