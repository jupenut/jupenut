/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
// Shown on the About screen, so a preview link can be matched to its change.
const commit = (process.env.GITHUB_SHA ?? '').slice(0, 7);
const appVersion = commit ? `${pkg.version} (${commit})` : pkg.version;
// The day this copy was built, such as "18 December 2026", so the About screen shows when it was last updated.
const buildDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

// Relative paths ('./') let the same build work at the live address
// (/jupenut/) and at every preview address (/jupenut/pr-preview/pr-N/).
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'apple-touch-icon-precomposed.png', 'icons/favicon.png'],
      manifest: {
        name: 'Curly Quotes – manuscript formatting checker',
        short_name: 'Curly Quotes',
        description: 'Find and fix formatting problems in a manuscript, privately on your own device.',
        lang: 'en-GB',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f6f4ef',
        theme_color: '#4338ca',
        icons: [
          { src: 'apple-touch-icon.png', sizes: '180x180', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Only the app itself is kept for offline use. The Stage 0 test pages
        // stay online-only and are never served in place of the app.
        globPatterns: ['index.html', 'assets/**/*.{js,css}', 'icons/*.png', '*.png'],
        globIgnores: ['lab/**'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\/pr-preview\//, /\/lab\//],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    target: ['safari16.4', 'chrome111', 'firefox115'],
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['tests/unit/setup.ts'],
  },
});
