import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const worker = await readFile(new URL('dist/sw.js', root), 'utf8')
const cached = new Set(
  [...worker.matchAll(/(?:url|["']url["'])\s*:\s*(["'])(.*?)\1/g)].map(match =>
    match[2].replace(/^\//, ''),
  ),
)
let checked = 0
for (const language of ['en', 'zh-TW']) {
  for (const file of await readdir(
    new URL(`public/locales/${language}/`, root),
  )) {
    if (!file.endsWith('.json')) continue
    const relative = `locales/${language}/${file}`
    assert.ok(cached.has(relative), `PWA precache is missing ${relative}`)
    assert.deepEqual(
      JSON.parse(await readFile(new URL(`dist/${relative}`, root), 'utf8')),
      JSON.parse(await readFile(new URL(`public/${relative}`, root), 'utf8')),
      `PWA catalog differs from source: ${relative}`,
    )
    checked++
  }
}
console.log(
  `Verified ${checked} English and Taiwan catalogs in the built PWA precache.`,
)
