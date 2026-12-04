import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { parseReleaseVersion } from '../src/utils/ReleaseVersion.js'
const root = fileURLToPath(new URL('../', import.meta.url))
const pkg = JSON.parse(await readFile(`${root}package.json`, 'utf8'))
const lock = JSON.parse(await readFile(`${root}package-lock.json`, 'utf8'))
const { forkVersion, upstreamVersion } = parseReleaseVersion(pkg.version)
assert.equal(lock.version, pkg.version, 'Lockfile root version differs')
assert.equal(
  lock.packages[''].version,
  pkg.version,
  'Lockfile package version differs',
)
const changelog = await readFile(`${root}CHANGELOG.md`, 'utf8')
const latest = changelog.match(
  /^## .*?\bv(\d+\.\d+\.\d+\+upstream\.\d+\.\d+\.\d+)/m,
)?.[1]
assert.equal(latest, pkg.version, 'Latest CHANGELOG version differs')
console.log(
  `Version checked: custom ${forkVersion}; upstream ${upstreamVersion}; package, lockfile and CHANGELOG match.`,
)
