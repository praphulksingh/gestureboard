import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './manifest.json';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
    svgr()
  ],
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      input: {
        board: 'board.html',
        popup: 'index.html',
        injector: 'src/content/injector.ts',
        background: 'src/background/index.ts',
      },
      output: {
        entryFileNames: `assets/[name].js`,
        chunkFileNames: `assets/[name]-[hash].js`,
        assetFileNames: `assets/[name]-[hash].[ext]`,
      }
    },
  },
});
