import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE is set to /mybelovedcrisha/ when building for GitHub Pages.
// VITE_STATIC=true builds the server-less version that runs on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
