import react from '@vitejs/plugin-react-swc'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.ico',
        'robots.txt',
        'apple-touch-icon.png',
        'safari-pinned-tab.svg',
        'mstile-150x150.png',
      ],
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,png,svg}'],
        globIgnores: ['index.html'],
      },
      manifest: JSON.parse(
        readFileSync(
          new URL('./public/manifest.webmanifest', import.meta.url),
          'utf8',
        ),
      ),
      workbox: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg}',
          'locales/en/*.json',
          'locales/zh-TW/*.json',
        ],
        skipWaiting: true, // Force the waiting service worker to become the active service worker
        clientsClaim: true, // Take control of uncontrolled clients as soon as the service worker becomes active
        maximumFileSizeToCacheInBytes: 6000000, // 6MB
        //Exclude API and Swagger routes from service worker navigation fallback
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/api\//, // Exclude all API routes
          /^\/swagger/, // Exclude all Swagger routes
        ],
      },
    }),
  ],

  resolve: {
    alias: [
      {
        // Locale modules require moment.js; use that same instance in the app.
        // Otherwise Vite selects dist/moment.js and its locale registry stays empty.
        find: /^moment$/,
        replacement: 'moment/moment.js',
      },
      {
        find: '@',
        replacement: '/src',
      },
    ],
  },
})
