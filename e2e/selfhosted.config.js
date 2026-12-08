import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from '@playwright/test'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export default defineConfig({
  testDir: './tests',
  testMatch: ['home-selfhosted.spec.js', 'circle-cache.spec.js'],
  outputDir: '/tmp/donetick-overview-test-results',
  timeout: 45_000,
  workers: 1,
  expect: { timeout: 20_000 },
  use: {
    baseURL: 'http://127.0.0.1:4278',
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4278 --strictPort',
    cwd: root,
    url: 'http://127.0.0.1:4278',
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
