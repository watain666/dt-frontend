import fs from 'node:fs'

import posthog from '@posthog/rollup-plugin'
import react from '@vitejs/plugin-react-swc'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const pkg = JSON.parse(
  fs.readFileSync(new URL('./package.json', import.meta.url), 'utf-8'),
)

export const getPosthogSourcemapConfig = ({ command, env = {} }) => {
  if (command !== 'build') return null

  const uploadFlag =
    env.POSTHOG_UPLOAD_SOURCEMAPS ??
    process.env.POSTHOG_UPLOAD_SOURCEMAPS ??
    'false'

  if (String(uploadFlag).toLowerCase() !== 'true') return null

  const personalApiKey = env.POSTHOG_API_KEY || process.env.POSTHOG_API_KEY
  const projectId = env.POSTHOG_PROJECT_ID || process.env.POSTHOG_PROJECT_ID
  const host = env.POSTHOG_HOST || process.env.POSTHOG_HOST

  if (!personalApiKey || !projectId || !host) return null

  return { personalApiKey, projectId, host }
}

export const shouldUploadPosthogSourcemaps = options =>
  Boolean(getPosthogSourcemapConfig(options))

// https://vitejs.dev/config/
export default ({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const posthogSourcemapConfig = getPosthogSourcemapConfig({
    command,
    env: { ...process.env, ...env },
  })

  return defineConfig({
    // Self-hosted builds use relative asset URLs so the backend can serve the app when under a prefix (e.g. Home Assistant ingress).
    // index.html has <base href="/"> which the backend updates when there is a prefix so relative URLs resolve properly.
    base: mode === 'selfhosted' ? './' : '/',
    define: {
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
    },
    // Strip console.* / debugger from production bundles only, so dev logging
    // is untouched. `command` is 'build' for `vite build`, 'serve' for the dev server.
    esbuild: {
      drop: command === 'build' ? ['console', 'debugger'] : [],
    },
    plugins: [
      react(),
      ...(posthogSourcemapConfig
        ? [
            posthog({
              ...posthogSourcemapConfig,
              sourcemaps: {
                deleteAfterUpload: true,
              },
            }),
          ]
        : []),
      VitePWA({
        includeAssets: [
          'favicon.ico',
          'robots.txt',
          'apple-touch-icon.png',
          'safari-pinned-tab.svg',
          'mstile-150x150.png',
        ],
        injectManifest: {
          globIgnores: ['index.html'],
          globPatterns: [
            '**/*.{js,css,html,png,svg}',
            'locales/en/*.json',
            'locales/zh-TW/*.json',
          ],
        },
        manifest: JSON.parse(
          fs.readFileSync(
            new URL('./public/manifest.webmanifest', import.meta.url),
            'utf8',
          ),
        ),
        registerType: 'prompt',
        workbox: {
          globPatterns: [
            '**/*.{js,css,html,ico,png,svg}',
            'locales/en/*.json',
            'locales/zh-TW/*.json',
          ],
          // The PWA plugin runs after PostHog's upload/cleanup stage, so prevent
          // it from leaving separate service-worker source maps in dist.
          sourcemap: false,
          maximumFileSizeToCacheInBytes: 6000000, // 6MB
          //Exclude API and Swagger routes from service worker navigation fallback
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//, // Exclude all API routes
            /^\/swagger/, // Exclude all Swagger routes
          ],
          // Do not use skipWaiting/clientsClaim with the prompt flow. The new
          // worker activates only after the user accepts the in-app update.
          skipWaiting: false,
        },
      }),
    ],

    server: {
      proxy: {
        '/api': {
          target: env.BACKEND_URL || 'http://localhost:2021',
          changeOrigin: false,
        },
      },
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem,p8,p12,mobileprovision}',
          '**/.git/**',
          '**/.secrets/**',
          '**/Config.local.xcconfig',
        ],
      },
    },
    resolve: {
      alias: [
        { find: /^moment$/, replacement: 'moment/moment.js' },
        {
          find: '@',
          replacement: '/src',
        },
      ],
    },
  })
}
