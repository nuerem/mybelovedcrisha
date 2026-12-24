# for my beloved Crisha ♡

A little navy-blue love letter on the internet — a starry night sky, hand-drawn kawaii stickers (a Cinnamoroll-ish puppy and a Kuromi-ish bunny), an envelope sealed with a pink wax heart, and a letter whose opening name **writes itself in cursive**.

Live site: **https://nuerem.github.io/mybelovedcrisha/**

---

## What's inside

- **Cover** — navy envelope, wax seal, stamps, floating die-cut stickers, and a **Read the letter** button.
- **The letter** — aged, fire-kissed parchment with charred edges, stains, creases and vintage corner ornaments; when it opens, **Crisha** is written at the top with a left-to-right handwriting animation (a sparkle travels along with the stroke), then the rest of the letter fades in line by line.
- **Background music** — `Silent Sanctuary - 14 (Instrumental Loop)` by flixxthaxilentone (`https://youtu.be/F16XBACTAoI`), played through the official YouTube IFrame Player API, looping quietly. Clicking **Read the letter** starts it right away; the pill in the corner toggles play/pause.
- **Send a little love** — a heart button with a burst of floating hearts and a counter.
- **Stickers** — all hand-authored SVGs in `public/stickers/` with a white die-cut border; nothing is loaded from third parties except the Google Fonts and the YouTube player.

Fonts (Google Fonts): **Great Vibes** (the written name + signature), **Parisienne** (headline), **Caveat** (letter body + paper notes), **Quicksand** (UI).

---

## Run it locally

Requires Node 20+ and pnpm.

```bash
pnpm install
pnpm dev
```

- Site: http://localhost:5173
- API: http://localhost:8787 (Vite proxies `/api` to it)

Other scripts:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Vite dev server + Express API together |
| `pnpm dev:api` | Express API only |
| `pnpm dev:web` | Vite dev server only |
| `pnpm build` | Production build into `dist/` |
| `pnpm start` | Serve `dist/` + the API from Express (port 8787) |
| `pnpm test` | Run the Node test suite (`tests/`) |
| `pnpm check` | Syntax-check the server files |

---

## Editing the letter

You can change the letter in two ways:

1. **In the seed file**
   - Edit `content/letter.json`. It is bundled into the frontend build, and the API falls back to it whenever no saved override exists.
   - Paragraphs are a list of strings; `envelope.to` falls back to `recipient`, `headline` falls back to `My beloved <recipient>`, and `date`, `ps`, `signature` may be empty.
   - Push to `main` to publish the change on GitHub Pages.
2. **On GitHub Pages (static mode)**
   - The Pages build is static (`VITE_STATIC=true`): there is no server, and the bundled `content/letter.json` is shown to every visitor.
   - Hearts and opens on the Pages site are counted in each visitor's browser (`localStorage`) — no analytics, no tracking.

### Letter fields

| Field | Notes |
| --- | --- |
| `recipient` | Written at the top of the letter in Great Vibes, also used in the page title ("for Crisha ♡"). Max 60 chars. |
| `eyebrow` | Tiny label above the cover title and letter name. |
| `headline` | Cover title; defaults to `My beloved <recipient>`. |
| `envelope.to` / `envelope.from` | Address lines on the envelope and cover. `to` defaults to `recipient`. |
| `kicker` | Opening line inside the letter, e.g. `My dearest Crisha,`. |
| `date` | Optional small line under the flourish. |
| `paragraphs` | Array of paragraphs (max 40, 2500 chars each, 15000 total). |
| `closing` / `signature` | Sign-off and cursive signature. |
| `ps` | Optional sticky-note postscript. |

Validation lives in `shared/letter.js` and is used by the API.

---

## Project structure

```
mybelovedcrisha/
├── content/letter.json        # Seed letter (edit this to change the published letter)
├── shared/letter.js           # Shared validation + defaults
├── server/
│   ├── index.js               # Express entry point (PORT, ADMIN_KEY, DB_PATH, DIST_DIR)
│   ├── app.js                 # Routes + static serving
│   └── store.js               # Tiny JSON-file store with serialized writes
├── src/
│   ├── App.jsx                # View flow, music, toast
│   ├── components/            # Cover, Letter, Starfield, MusicDock, Icons
│   ├── hooks/                 # useMusic (YouTube IFrame API), reduced-motion hook
│   ├── lib/                   # api.js (server/static dual mode), assets.js
│   └── styles/                # base.css, cover.css, letter.css
├── public/stickers/*.svg      # Hand-drawn kawaii stickers + favicon
├── tests/                     # node:test suites (API + validation)
└── .github/workflows/         # tests.yml + pages.yml
```

---

## API (server mode)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check |
| `GET` | `/api/letter` | — | `{ letter, stats }` |
| `PUT` | `/api/letter` | `x-admin-key` | Validate + save a letter override |
| `DELETE` | `/api/letter` | `x-admin-key` | Reset back to `content/letter.json` |
| `POST` | `/api/letter/heart` | — | Increment the love counter |
| `POST` | `/api/letter/open` | — | Record that the letter was opened |

### Environment variables

| Variable | Default | Used by |
| --- | --- | --- |
| `PORT` | `8787` | `server/index.js` |
| `ADMIN_KEY` | `mybeloved-crisha` (dev fallback) | API auth; **set this in production** |
| `DB_PATH` | `server/data/store.json` | JSON store location |
| `DIST_DIR` | `./dist` | Built frontend served by Express |
| `VITE_STATIC` | unset | Set `true` for the static GitHub Pages build |
| `VITE_BASE` | `/` | Set `/mybelovedcrisha/` for the Pages build |
| `VITE_API_BASE` | `''` | Optional absolute API URL if hosting the API elsewhere |

Example production run on a VPS/Render/Railway:

```bash
pnpm install
ADMIN_KEY='something-only-you-know' pnpm build
ADMIN_KEY='something-only-you-know' pnpm start
```

---

## Deploying to GitHub Pages

The repo includes two workflows:

- **`.github/workflows/tests.yml`** — runs `pnpm test` and a production build on every push and pull request.
- **`.github/workflows/pages.yml`** — on push to `main` (or manual dispatch): builds with
  `VITE_STATIC=true VITE_BASE=/mybelovedcrisha/ pnpm build` and deploys `dist/` with `actions/deploy-pages`.

One-time setup: in **Settings → Pages**, set **Source** to **GitHub Actions** (or run
`gh api -X POST repos/nuerem/mybelovedcrisha/pages -f build_type=workflow`). If the repository is private, GitHub Pages requires a plan that supports Pages on private repos; making the repo public is the simplest fix.

The site is then at `https://nuerem.github.io/mybelovedcrisha/`.

To preview the exact Pages build locally:

```bash
VITE_STATIC=true VITE_BASE=/mybelovedcrisha/ pnpm build
# serve dist/ under the /mybelovedcrisha/ prefix, e.g. with npx serve or any static server
```

---

## Tests

```bash
pnpm test
```

Covers letter validation/normalization, API auth and validation errors, saving + persistence across store reloads, reset-to-seed, heart/open counters and concurrent heart increments.

---

Made with ♥ just for Crisha.
