import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// ATLAS frontend build. Source root is ./web, output goes to ./dist (served by server/index.mjs).
export default defineConfig({
  root: path.resolve(import.meta.dirname, 'web'),
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
  define: {
    CESIUM_BASE_URL: JSON.stringify('./cesium/'),
  },
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 6000,
    sourcemap: false,
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:8484' },
  },
});
