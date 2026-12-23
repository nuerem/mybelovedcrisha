const base = import.meta.env.BASE_URL || '/';

/** Resolve a file from /public, respecting Vite's base path (needed for GitHub Pages). */
export function asset(path) {
  return `${base}${String(path).replace(/^\/+/, '')}`;
}

export function sticker(name) {
  return asset(`stickers/${name}.svg`);
}
