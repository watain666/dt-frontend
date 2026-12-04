import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { parseOptions, updateVersion } from '../bump-version.js'
import {
  bumpReleaseVersion,
  parseReleaseVersion,
} from '../src/utils/ReleaseVersion.js'

test('full release version separates own SemVer from the upstream baseline', () => {
  assert.deepEqual(parseReleaseVersion('1.0.0+upstream.1.2.28'), {
    forkVersion: '1.0.0',
    upstreamVersion: '1.2.28',
  })
  for (const value of [
    '1.0.0-tiaui.1',
    '1.0.0+tiaui.1',
    '01.0.0+upstream.1.2.28',
    '1.0.0+upstream.01.2.28',
  ])
    assert.throws(() => parseReleaseVersion(value))
})

test('patch, minor and major increments preserve upstream metadata and reset lower parts', () => {
  assert.equal(
    bumpReleaseVersion('1.2.9+upstream.1.2.28', 'patch'),
    '1.2.10+upstream.1.2.28',
  )
  assert.equal(
    bumpReleaseVersion('1.2.9+upstream.1.2.28', 'minor'),
    '1.3.0+upstream.1.2.28',
  )
  assert.equal(
    bumpReleaseVersion('1.2.9+upstream.1.2.28', 'major'),
    '2.0.0+upstream.1.2.28',
  )
  assert.equal(
    bumpReleaseVersion('1.2.9+upstream.1.2.28', 'minor', '1.2.29'),
    '1.3.0+upstream.1.2.29',
  )
  assert.throws(() => bumpReleaseVersion('1.0.0+upstream.1.2.28', 'typo'))
})

test('CLI rejects unknown or incomplete arguments', () => {
  assert.deepEqual(parseOptions(['minor', '--upstream', '1.2.29']), {
    type: 'minor',
    options: { upstream: '1.2.29' },
  })
  assert.throws(() => parseOptions(['--upstream']))
  assert.throws(() => parseOptions(['--set', '--native']))
  assert.throws(() => parseOptions(['typo']))
})

async function fixture(callback) {
  const root = await mkdtemp(path.join(tmpdir(), 'donetick-version-test-'))
  const pkg = {
    name: 'fixture',
    version: '1.2.9+upstream.1.2.28',
    scripts: { build: 'vite build' },
  }
  const lock = {
    version: pkg.version,
    lockfileVersion: 3,
    packages: {
      '': { name: pkg.name, version: pkg.version },
      'node_modules/fixture-dep': { version: '7.8.9' },
    },
  }
  await writeFile(path.join(root, 'package.json'), JSON.stringify(pkg))
  await writeFile(path.join(root, 'package-lock.json'), JSON.stringify(lock))
  try {
    await callback(root, pkg, lock)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

test('bump updates all root markers without changing dependency versions or requiring native projects', () =>
  fixture(async root => {
    assert.equal(updateVersion('patch', { root }), '1.2.10+upstream.1.2.28')
    const pkg = JSON.parse(
      await readFile(path.join(root, 'package.json'), 'utf8'),
    )
    const lock = JSON.parse(
      await readFile(path.join(root, 'package-lock.json'), 'utf8'),
    )
    assert.equal(pkg.version, '1.2.10+upstream.1.2.28')
    assert.equal(lock.version, pkg.version)
    assert.equal(lock.packages[''].version, pkg.version)
    assert.equal(lock.packages['node_modules/fixture-dep'].version, '7.8.9')
    assert.equal(pkg.scripts.build, 'vite build')
  }))

test('invalid versions leave both package files untouched', () =>
  fixture(async root => {
    const files = ['package.json', 'package-lock.json']
    const before = await Promise.all(
      files.map(file => readFile(path.join(root, file), 'utf8')),
    )
    assert.throws(() => updateVersion('patch', { root, upstream: 'invalid' }))
    assert.deepEqual(
      await Promise.all(
        files.map(file => readFile(path.join(root, file), 'utf8')),
      ),
      before,
    )
  }))

test('first fork release can start at 1.0.0 independently of the old official version', () =>
  fixture(async root => {
    const packagePath = path.join(root, 'package.json')
    const pkg = JSON.parse(await readFile(packagePath, 'utf8'))
    pkg.version = '1.2.28'
    await writeFile(packagePath, JSON.stringify(pkg))
    assert.equal(
      updateVersion('patch', { root, set: '1.0.0', upstream: '1.2.28' }),
      '1.0.0+upstream.1.2.28',
    )
  }))
