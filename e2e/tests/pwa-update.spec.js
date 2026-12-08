import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, test } from '@playwright/test'

const dist = fileURLToPath(new URL('../../dist/', import.meta.url))
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}
let server
let revision = 0

test.beforeAll(async () => {
  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname
    const asset = path.resolve(dist, '.' + pathname)
    if (!asset.startsWith(dist)) {
      response.writeHead(403).end()
      return
    }
    try {
      let body
      let extension = path.extname(asset)
      try {
        body = await readFile(asset)
      } catch {
        body = await readFile(path.join(dist, 'index.html'))
        extension = '.html'
      }
      if (pathname === '/sw.js') {
        // Use the real generated worker. Change only its revision and delay
        // activation so the button's loading state is observable before reload.
        body = `const activate = self.skipWaiting.bind(self);
self.skipWaiting = () => new Promise(resolve => setTimeout(() => resolve(activate()), 1500));
${body}\n// Test worker revision ${revision}\n`
      }
      response.writeHead(200, {
        'Content-Type': contentTypes[extension] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      })
      response.end(body)
    } catch {
      response.writeHead(500).end()
    }
  })
  await new Promise(resolve => server.listen(4279, '127.0.0.1', resolve))
})

test.afterAll(async () => {
  server.closeAllConnections()
  await new Promise(resolve => server.close(resolve))
})

for (const entry of ['banner', 'settings']) {
  test(`PWA update from ${entry} shows loading and reloads without a theme crash`, async ({
    page,
  }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.addInitScript(() => {
      localStorage.setItem('token', 'pwa-fixture-token')
      localStorage.setItem('token_expiry', '2099-01-01T00:00:00Z')
      localStorage.setItem('language', JSON.stringify('zh-TW'))
      localStorage.setItem('i18nextLng', 'zh-TW')
      localStorage.setItem('offline_feature_enabled', 'false')
      localStorage.setItem('timezone', 'Asia/Taipei')
      // React Router catches this exception, and activation can reload away
      // from its error screen. Preserve the exact symptom across navigation.
      new MutationObserver(() => {
        const message =
          "Cannot read properties of undefined (reading 'backgroundColor')"
        if (document.body?.textContent.includes(message))
          sessionStorage.setItem('pwa-update-crash', message)
      }).observe(document, {
        childList: true,
        subtree: true,
        characterData: true,
      })
    })
    await page.route('**/api/v1/**', route => {
      const endpoint = new URL(route.request().url()).pathname
      let body = { res: [] }
      if (endpoint.endsWith('/resource')) body = { api_version: 'pwa-fixture' }
      if (endpoint.endsWith('/users/profile'))
        body = {
          res: {
            id: 1,
            circleId: 1,
            displayName: '更新測試',
            role: 'admin',
            userType: 0,
            timezone: 'Asia/Taipei',
            expiration: '2099-01-01T00:00:00Z',
          },
        }
      if (endpoint.endsWith('/circles'))
        body = { res: { id: 1, name: '更新測試群組' } }
      return route.fulfill({ json: body })
    })
    await page.route('https://**', route =>
      route.request().url().includes('/api/v1/')
        ? route.fallback()
        : route.abort(),
    )
    const route = entry === 'settings' ? '/settings' : '/home'
    await page.goto(route)
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    // The first worker controls the page after navigation. Its replacement must
    // wait for the user's choice, just as it does on the production site.
    await page.reload()
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true)
    revision += 1
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      await registration.update()
    })
    const banner = page.locator('.MuiSnackbar-root')
    await expect(banner).toBeVisible()
    await expect
      .poll(() =>
        page.evaluate(
          async () => !!(await navigator.serviceWorker.ready).waiting,
        ),
      )
      .toBe(true)
    let button = banner.getByRole('button', { name: '重新整理', exact: true })
    if (entry === 'settings') {
      await banner.getByRole('button', { name: '關閉', exact: true }).click()
      button = page.getByRole('button', { name: '有可用更新', exact: true })
    }
    await expect(button).toBeVisible()
    const reloaded = page.waitForEvent('framenavigated', {
      predicate: frame => frame === page.mainFrame(),
    })
    // Observe before clicking: Chromium may wait for the worker-triggered
    // navigation before resolving click(), after the loading UI is gone.
    const showsLoading = Promise.all([
      expect(button).toBeDisabled({ timeout: 5000 }),
      expect(page.getByRole('progressbar').first()).toBeVisible({
        timeout: 5000,
      }),
    ]).then(
      () => true,
      () => false,
    )
    await button.click()
    await reloaded
    expect(
      await page.evaluate(() => sessionStorage.getItem('pwa-update-crash')),
    ).toBeNull()
    expect(
      errors.filter(error => /backgroundColor|TypeError/.test(error)),
    ).toEqual([])
    expect(await showsLoading).toBe(true)
    await expect(
      page.getByRole('navigation', { name: '主要導覽', exact: true }),
    ).toBeVisible()
    await expect(page.getByText('發生了一點問題', { exact: true })).toHaveCount(
      0,
    )
    await expect(page.locator('.MuiSnackbar-root')).toHaveCount(0)
    expect(new URL(page.url()).pathname).toBe(route)
  })
}
