import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { parseReleaseVersion } from '../src/utils/ReleaseVersion.js'
export const checkVersion = async (
  root = fileURLToPath(new URL('../', import.meta.url)),
) => {
  const pkg = JSON.parse(
    await readFile(path.join(root, 'package.json'), 'utf8'),
  )
  const lock = JSON.parse(
    await readFile(path.join(root, 'package-lock.json'), 'utf8'),
  )
  const { forkVersion, upstreamVersion } = parseReleaseVersion(pkg.version)
  assert.equal(lock.version, pkg.version, 'Lockfile root version differs')
  assert.equal(
    lock.packages[''].version,
    pkg.version,
    'Lockfile package version differs',
  )
  const changelog = await readFile(path.join(root, 'CHANGELOG.md'), 'utf8')
  const latest = changelog.match(
    /^## .*?\bv(\d+\.\d+\.\d+(?:\.baseon\.|\+upstream\.)\d+\.\d+\.\d+)(?=[*\]\s]|$)/m,
  )?.[1]
  assert.equal(
    latest?.replace('+upstream.', '.baseon.'),
    pkg.version,
    'Latest CHANGELOG version differs',
  )
  return { forkVersion, upstreamVersion }
}

if (
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
  const { forkVersion, upstreamVersion } = await checkVersion()
  console.log(
    `Version checked: custom ${forkVersion}; upstream ${upstreamVersion}; package, lockfile and CHANGELOG match.`,
  )
}
