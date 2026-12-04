import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const server = await createServer({
  configFile: false,
  root,
  logLevel: 'silent',
  plugins: [
    {
      name: 'api-url-fixture',
      enforce: 'pre',
      resolveId(source, importer) {
        if (
          source === './ApiClient' &&
          importer?.endsWith('/utils/FeatureToggle.js')
        )
          return '\0fixture-api-client'
      },
      load(id) {
        if (id === '\0fixture-api-client')
          return `export const apiClient = { getApiURL: () => globalThis.notificationTestUrl, get customServerURL() { return globalThis.notificationTestUrl } }`
      },
    },
  ],
  server: { middlewareMode: true, watch: null },
})
after(() => {
  delete globalThis.notificationTestUrl
  return server.close()
})
const { isOfficialDonetickInstanceSync } = await server.ssrLoadModule(
  '/src/utils/FeatureToggle.js',
)

test('notification availability is a synchronous boolean, never a truthy Promise', () => {
  globalThis.notificationTestUrl = 'https://dtb.tiaui.co/api/v1'
  const available = isOfficialDonetickInstanceSync()
  assert.equal(typeof available, 'boolean')
  assert.equal(available, false)
})

test('official API URLs are recognized without accepting misleading hostnames', () => {
  for (const url of [
    'https://api.donetick.com/api/v1',
    'https://donetick.com/api/v1',
  ]) {
    globalThis.notificationTestUrl = url
    assert.equal(isOfficialDonetickInstanceSync(), true)
  }
  for (const url of [
    '',
    'not a URL',
    'https://donetick.com.example.org/api',
    'https://example.org/donetick.com',
  ]) {
    globalThis.notificationTestUrl = url
    assert.equal(isOfficialDonetickInstanceSync(), false)
  }
})
