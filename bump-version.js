#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  bumpReleaseVersion,
  formatReleaseVersion,
  parseReleaseVersion,
} from './src/utils/ReleaseVersion.js'

const repoRoot = path.dirname(fileURLToPath(import.meta.url))

export const updateVersion = (type = 'patch', options = {}) => {
  const root = options.root ?? repoRoot
  const packagePath = path.join(root, 'package.json')
  const lockPath = path.join(root, 'package-lock.json')
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'))
  const nextVersion = options.set
    ? formatReleaseVersion(
        options.set,
        options.upstream ?? parseReleaseVersion(pkg.version).upstreamVersion,
      )
    : bumpReleaseVersion(pkg.version, type, options.upstream)

  // iOS reads the core from package.json at prepare time; only Android stores it.
  if (options.native) {
    const gradle = fs.readFileSync(
      path.join(root, 'android/app/build.gradle'),
      'utf8',
    )
    const build = Number(gradle.match(/versionCode\s+(\d+)/)?.[1] ?? 1) + 1
    const { forkVersion } = parseReleaseVersion(nextVersion)
    const cli = path.join(root, 'node_modules/.bin/capacitor-set-version')
    execFileSync(cli, ['set:android', '-v', forkVersion, '-b', String(build)], {
      cwd: root,
      stdio: 'inherit',
    })
  }
  pkg.version = nextVersion
  lock.version = nextVersion
  lock.packages[''].version = nextVersion
  fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\n')
  fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n')
  return nextVersion
}

export const parseOptions = args => {
  let type = 'patch'
  const options = {}
  for (let index = 0; index < args.length; index++) {
    const arg = args[index]
    if (['patch', 'minor', 'major'].includes(arg)) type = arg
    else if (arg === '--native') options.native = true
    else if (arg === '--set' || arg === '--upstream') {
      const value = args[++index]
      if (!value || value.startsWith('--'))
        throw new Error(`Missing value for ${arg}`)
      options[arg.slice(2)] = value
    } else throw new Error(`Unknown option: ${arg}`)
  }
  return { type, options }
}

if (
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
  try {
    const { options, type } = parseOptions(process.argv.slice(2))
    console.log(`Version: ${updateVersion(type, options)}`)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
