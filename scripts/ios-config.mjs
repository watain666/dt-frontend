import assert from 'node:assert/strict'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { parse } from 'dotenv'

import { parseReleaseVersion } from '../src/utils/ReleaseVersion.js'

export const repositoryRoot = fileURLToPath(new URL('../', import.meta.url))

export const loadIOSEnvironment = (root, overrides = process.env) => {
  const file = path.join(root, '.env.ios.local')
  return {
    ...(existsSync(file) ? parse(readFileSync(file)) : {}),
    ...overrides,
  }
}

const required = (env, key) => {
  assert.ok(env[key]?.trim(), `Missing ${key}; configure .env.ios.local or CI`)
  return env[key].trim()
}

const setting = (env, key, pattern) => {
  const value = required(env, key)
  assert.ok(!/[\r\n$#"\\]|\/\*|\/\//.test(value), `Invalid ${key}`)
  if (pattern) assert.match(value, pattern, `Invalid ${key}`)
  return value
}

const googleString = (xml, key) => {
  const value = xml.match(
    new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`),
  )?.[1]
  assert.ok(value, `GoogleService-Info.plist is missing ${key} (XML required)`)
  return value
}

export const resolveIOSConfig = (root, env, { upload = false } = {}) => {
  const identifier = /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/
  const appId = setting(env, 'IOS_APP_ID', identifier)
  assert.notEqual(
    appId,
    'com.donetick.app',
    'IOS_APP_ID must identify this fork',
  )
  const team = setting(env, 'IOS_TEAM_ID', /^[A-Z0-9]{10}$/)
  const appGroup = setting(env, 'IOS_APP_GROUP', /^group\.[A-Za-z0-9.-]+$/)
  const domain = setting(
    env,
    'IOS_ASSOCIATED_DOMAIN',
    /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/,
  )
  const build = setting(env, 'IOS_BUILD_NUMBER', /^[1-9]\d*$/)
  const name = setting(env, 'IOS_APP_NAME')
  const profiles = {
    app: setting(env, 'IOS_PROFILE_APP'),
    widget: setting(env, 'IOS_PROFILE_WIDGET'),
    share: setting(env, 'IOS_PROFILE_SHARE'),
  }
  for (const key of ['VITE_APP_API_URL', 'VITE_APP_REDIRECT_URL']) {
    const value = required(env, key)
    assert.ok(value.startsWith('https://'), `${key} must use HTTPS`)
    const url = new URL(value)
    assert.ok(
      !url.username && !url.password,
      `${key} must not contain credentials`,
    )
  }
  assert.equal(
    env.VITE_IS_SELF_HOSTED,
    'true',
    'VITE_IS_SELF_HOSTED must be true',
  )
  const webClient = required(env, 'VITE_APP_GOOGLE_CLIENT_ID')
  assert.ok(
    !webClient.startsWith('YOUR_') &&
      webClient.endsWith('.apps.googleusercontent.com'),
    'Configure VITE_APP_GOOGLE_CLIENT_ID for your Google project',
  )
  const firebasePath = path.resolve(
    root,
    required(env, 'IOS_GOOGLE_SERVICE_PLIST_PATH'),
  )
  assert.ok(
    existsSync(firebasePath),
    'IOS_GOOGLE_SERVICE_PLIST_PATH does not exist',
  )
  const firebase = readFileSync(firebasePath, 'utf8')
  assert.equal(
    googleString(firebase, 'BUNDLE_ID'),
    appId,
    'Firebase BUNDLE_ID must match IOS_APP_ID',
  )
  const client = googleString(firebase, 'CLIENT_ID')
  assert.match(client, /^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$/)
  const reversedClient = googleString(firebase, 'REVERSED_CLIENT_ID')
  assert.equal(
    reversedClient,
    client.split('.').reverse().join('.'),
    'Firebase Google client IDs do not match',
  )
  if (env.VITE_APP_IOS_CLIENT_ID) {
    assert.equal(
      env.VITE_APP_IOS_CLIENT_ID,
      client,
      'iOS Google client IDs differ',
    )
  }
  if (upload) {
    setting(env, 'ASC_KEY_ID', /^[A-Z0-9]{10}$/)
    setting(env, 'ASC_ISSUER_ID', /^[a-fA-F0-9-]{36}$/)
    const keyPath = path.resolve(root, required(env, 'ASC_KEY_PATH'))
    assert.ok(existsSync(keyPath), 'ASC_KEY_PATH does not exist')
  }
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
  const version = parseReleaseVersion(pkg.version).forkVersion
  const settings = {
    DT_IOS_APP_ID: appId,
    DT_IOS_WIDGET_ID: `${appId}.widget`,
    DT_IOS_SHARE_ID: `${appId}.share`,
    DT_IOS_APP_NAME: name,
    DT_IOS_TEAM_ID: team,
    DT_IOS_APP_GROUP: appGroup,
    DT_IOS_ASSOCIATED_DOMAIN: `applinks:${domain}`,
    DT_IOS_GOOGLE_REVERSED_CLIENT_ID: reversedClient,
    DT_IOS_VERSION: version,
    DT_IOS_BUILD: build,
    DT_IOS_PROFILE_APP: profiles.app,
    DT_IOS_PROFILE_WIDGET: profiles.widget,
    DT_IOS_PROFILE_SHARE: profiles.share,
  }
  return {
    firebasePath,
    settings,
    env: { ...env, VITE_APP_IOS_CLIENT_ID: client },
  }
}

export const writeIOSConfig = (root, config) => {
  const text = Object.entries(config.settings)
    .map(([key, value]) => `${key} = ${value}`)
    .join('\n')
  writeFileSync(path.join(root, 'ios/App/Config.local.xcconfig'), `${text}\n`)
  const destination = path.join(root, 'ios/App/App/GoogleService-Info.plist')
  if (path.resolve(config.firebasePath) !== destination) {
    copyFileSync(config.firebasePath, destination)
  }
}

if (
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
  try {
    const config = resolveIOSConfig(
      repositoryRoot,
      loadIOSEnvironment(repositoryRoot),
    )
    writeIOSConfig(repositoryRoot, config)
    console.log('iOS configuration prepared; account settings remain local.')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
