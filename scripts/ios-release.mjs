import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  loadIOSEnvironment,
  repositoryRoot,
  resolveIOSConfig,
  writeIOSConfig,
} from './ios-config.mjs'

export const releaseIOS = ({
  root = repositoryRoot,
  env = loadIOSEnvironment(root),
  platform = process.platform,
  mode = 'build',
  run = execFileSync,
} = {}) => {
  assert.ok(
    ['build', 'sync', 'upload'].includes(mode),
    'Invalid iOS release mode',
  )
  assert.equal(platform, 'darwin', 'iOS builds require macOS with Xcode 26+')
  const config = resolveIOSConfig(root, env, { upload: mode === 'upload' })
  writeIOSConfig(root, config)
  const options = { cwd: root, env: config.env, stdio: 'inherit' }
  run('npm', ['run', 'build', '--', '--mode', 'selfhosted'], options)
  run('npx', ['--no-install', 'cap', 'sync', 'ios'], options)
  if (mode !== 'sync') {
    run('bundle', ['exec', 'fastlane', 'ios', 'release'], options)
  }
  if (mode === 'upload') {
    run('bundle', ['exec', 'fastlane', 'ios', 'upload'], options)
  }
}

if (
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
  try {
    const args = process.argv.slice(2)
    assert.ok(
      args.length <= 1 &&
        args.every(arg => ['--sync', '--upload'].includes(arg)),
      'Usage: node scripts/ios-release.mjs [--sync|--upload]',
    )
    releaseIOS({ mode: args[0]?.slice(2) || 'build' })
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
