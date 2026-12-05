import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import plist from 'plist'
import { createServer } from 'vite'
import xcode from 'xcode'

import { updateVersion } from '../bump-version.js'
import {
  loadIOSEnvironment,
  resolveIOSConfig,
  writeIOSConfig,
} from '../scripts/ios-config.mjs'
import { releaseIOS } from '../scripts/ios-release.mjs'
import productionConfig from '../vite.config.mjs'

const repo = fileURLToPath(new URL('../', import.meta.url))
const fixture = t => {
  const root = mkdtempSync(path.join(tmpdir(), 'donetick-ios-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(path.join(root, 'ios/App/App'), { recursive: true })
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ version: '1.4.3+upstream.1.2.78' }),
  )
  const firebase = `<plist><dict>
    <key>BUNDLE_ID</key><string>co.example.tasks</string>
    <key>CLIENT_ID</key><string>123-example.apps.googleusercontent.com</string>
    <key>REVERSED_CLIENT_ID</key><string>com.googleusercontent.apps.123-example</string>
  </dict></plist>`
  writeFileSync(path.join(root, 'GoogleService-Info.plist'), firebase)
  writeFileSync(
    path.join(root, 'AuthKey.p8'),
    'PRIVATE-KEY-FIXTURE-DO-NOT-BUNDLE',
  )
  const env = {
    IOS_APP_ID: 'co.example.tasks',
    IOS_APP_NAME: 'Tasks Test',
    IOS_TEAM_ID: 'A1B2C3D4E5',
    IOS_APP_GROUP: 'group.co.example.tasks',
    IOS_ASSOCIATED_DOMAIN: 'tasks.example.co',
    IOS_BUILD_NUMBER: '23',
    IOS_PROFILE_APP: 'Tasks App Store',
    IOS_PROFILE_WIDGET: 'Tasks Widget App Store',
    IOS_PROFILE_SHARE: 'Tasks Share App Store',
    IOS_GOOGLE_SERVICE_PLIST_PATH: 'GoogleService-Info.plist',
    ASC_KEY_PATH: 'AuthKey.p8',
    ASC_KEY_ID: 'Z9Y8X7W6V5',
    ASC_ISSUER_ID: '12345678-1234-1234-1234-123456789abc',
    VITE_APP_API_URL: 'https://api.example.co',
    VITE_APP_REDIRECT_URL: 'https://tasks.example.co',
    VITE_APP_GOOGLE_CLIENT_ID: '123-web.apps.googleusercontent.com',
    VITE_IS_SELF_HOSTED: 'true',
  }
  return { root, env, firebase }
}

test('iOS local dotenv handles quoted paths and gives CI variables precedence', t => {
  const { root } = fixture(t)
  writeFileSync(
    path.join(root, '.env.ios.local'),
    'IOS_APP_NAME="Local app"\nASC_KEY_PATH="a path/AuthKey.p8"\nIOS_BUILD_NUMBER=1\n',
  )
  const env = loadIOSEnvironment(root, { IOS_BUILD_NUMBER: '24' })
  assert.equal(env.IOS_APP_NAME, 'Local app')
  assert.equal(env.ASC_KEY_PATH, 'a path/AuthKey.p8')
  assert.equal(env.IOS_BUILD_NUMBER, '24')
})

test('one environment prepares all target IDs, versions, profiles and Google callbacks', t => {
  const { env, firebase, root } = fixture(t)
  const config = resolveIOSConfig(root, env)
  writeIOSConfig(root, config)
  const settings = readFileSync(
    path.join(root, 'ios/App/Config.local.xcconfig'),
    'utf8',
  )
  assert.match(settings, /DT_IOS_WIDGET_ID = co.example.tasks.widget/)
  assert.match(settings, /DT_IOS_SHARE_ID = co.example.tasks.share/)
  assert.match(settings, /DT_IOS_APP_GROUP = group.co.example.tasks/)
  assert.match(settings, /DT_IOS_VERSION = 1.4.3\n/)
  assert.match(settings, /DT_IOS_BUILD = 23\n/)
  assert.match(settings, /DT_IOS_PROFILE_WIDGET = Tasks Widget App Store/)
  assert.match(settings, /DT_IOS_PROFILE_SHARE = Tasks Share App Store/)
  assert.equal(
    config.env.VITE_APP_IOS_CLIENT_ID,
    '123-example.apps.googleusercontent.com',
  )
  assert.equal(
    readFileSync(
      path.join(root, 'ios/App/App/GoogleService-Info.plist'),
      'utf8',
    ),
    firebase,
  )
  assert.doesNotMatch(settings, /ASC_|PRIVATE-KEY|AuthKey/)
})

test('missing fields, upstream identity and unsafe xcconfig text fail before writing', t => {
  const { env, root } = fixture(t)
  for (const [key, value, message] of [
    ['IOS_TEAM_ID', '', /Missing IOS_TEAM_ID/],
    ['IOS_APP_ID', 'com.donetick.app', /must identify this fork/],
    ['IOS_PROFILE_APP', 'Injected\nOTHER = value', /Invalid IOS_PROFILE_APP/],
    ['IOS_BUILD_NUMBER', '0', /Invalid IOS_BUILD_NUMBER/],
    ['VITE_APP_API_URL', 'http://localhost', /must use HTTPS/],
  ]) {
    assert.throws(
      () => resolveIOSConfig(root, { ...env, [key]: value }),
      message,
    )
  }
})

test('a Firebase file for another app or a mismatched Google client is rejected', t => {
  const { env, firebase, root } = fixture(t)
  writeFileSync(
    path.join(root, 'GoogleService-Info.plist'),
    firebase.replace('co.example.tasks', 'co.other.tasks'),
  )
  assert.throws(() => resolveIOSConfig(root, env), /BUNDLE_ID must match/)
  writeFileSync(path.join(root, 'GoogleService-Info.plist'), firebase)
  assert.throws(
    () =>
      resolveIOSConfig(root, {
        ...env,
        VITE_APP_IOS_CLIENT_ID: 'other-client',
      }),
    /client IDs differ/,
  )
})

test('TestFlight upload preflights its API key before any build starts', t => {
  const { env, root } = fixture(t)
  let calls = 0
  assert.throws(
    () =>
      releaseIOS({
        root,
        env: { ...env, ASC_KEY_PATH: 'missing-key.p8' },
        platform: 'darwin',
        mode: 'upload',
        run: () => calls++,
      }),
    /ASC_KEY_PATH does not exist/,
  )
  assert.equal(calls, 0)
})

test('native release builds self-hosted assets, syncs only iOS and uploads last', t => {
  const { env, root } = fixture(t)
  const calls = []
  releaseIOS({
    root,
    env,
    platform: 'darwin',
    mode: 'upload',
    run: (command, args, options) => calls.push({ command, args, options }),
  })
  assert.deepEqual(
    calls.map(({ args, command }) => [command, ...args]),
    [
      ['npm', 'run', 'build', '--', '--mode', 'selfhosted'],
      ['npx', '--no-install', 'cap', 'sync', 'ios'],
      ['bundle', 'exec', 'fastlane', 'ios', 'release'],
      ['bundle', 'exec', 'fastlane', 'ios', 'upload'],
    ],
  )
  for (const call of calls) {
    assert.equal(call.options.cwd, root)
    assert.equal(
      call.options.env.VITE_APP_IOS_CLIENT_ID,
      '123-example.apps.googleusercontent.com',
    )
    assert.equal(call.options.env.VITE_APP_API_URL, env.VITE_APP_API_URL)
    assert.ok(!call.args.some(arg => arg.includes(env.ASC_ISSUER_ID)))
  }
})

test('Linux stops before invoking native tools; sync does not archive or upload', t => {
  const { env, root } = fixture(t)
  const calls = []
  const run = (command, args) => calls.push([command, ...args])
  assert.throws(
    () => releaseIOS({ root, env, platform: 'linux', run }),
    /require macOS/,
  )
  assert.equal(calls.length, 0)
  releaseIOS({ root, env, platform: 'darwin', mode: 'sync', run })
  assert.equal(calls.length, 2)
})

test('private local files are ignored while the template can be committed', () => {
  for (const file of [
    '.env.ios.local',
    '.secrets/ios/AuthKey.p8',
    'ios/App/Config.local.xcconfig',
  ]) {
    execFileSync('git', ['check-ignore', '--quiet', file], { cwd: repo })
  }
  assert.equal(
    spawnSync('git', ['check-ignore', '--no-index', '.env.ios.example'], {
      cwd: repo,
      encoding: 'utf8',
      stdio: 'pipe',
    }).status,
    1,
  )
})

test('the actual Xcode targets and entitlements consume the same environment', t => {
  const { env, root } = fixture(t)
  const { settings } = resolveIOSConfig(root, env)
  const project = xcode.project(
    path.join(repo, 'ios/App/App.xcodeproj/project.pbxproj'),
  )
  project.parseSync()
  const configs = project.pbxXCBuildConfigurationSection()
  const expand = value =>
    value.replaceAll('"', '').replace(/\$\(([^)]+)\)/g, (_, key) => {
      assert.ok(settings[key], `Missing native setting ${key}`)
      return settings[key]
    })
  for (const [debug, release, expectedId, profile] of [
    [
      '504EC3171FED79650016851F',
      '504EC3181FED79650016851F',
      env.IOS_APP_ID,
      env.IOS_PROFILE_APP,
    ],
    [
      'D0AC000000000000000000F2',
      'D0AC000000000000000000F3',
      `${env.IOS_APP_ID}.widget`,
      env.IOS_PROFILE_WIDGET,
    ],
    [
      'D0AC000000000000000000F5',
      'D0AC000000000000000000F6',
      `${env.IOS_APP_ID}.share`,
      env.IOS_PROFILE_SHARE,
    ],
  ]) {
    for (const id of [debug, release]) {
      const build = configs[id].buildSettings
      assert.equal(expand(build.PRODUCT_BUNDLE_IDENTIFIER), expectedId)
      assert.equal(expand(build.DEVELOPMENT_TEAM), env.IOS_TEAM_ID)
      assert.equal(expand(build.MARKETING_VERSION), '1.4.3')
      assert.equal(expand(build.CURRENT_PROJECT_VERSION), env.IOS_BUILD_NUMBER)
      const entitlementFile = path.join(
        repo,
        'ios/App',
        build.CODE_SIGN_ENTITLEMENTS,
      )
      const entitlements = plist.parse(readFileSync(entitlementFile, 'utf8'))
      assert.deepEqual(
        entitlements['com.apple.security.application-groups'].map(expand),
        [env.IOS_APP_GROUP],
      )
    }
    assert.equal(
      expand(configs[release].buildSettings.PROVISIONING_PROFILE_SPECIFIER),
      profile,
    )
  }
  for (const id of ['504EC3141FED79650016851F', '504EC3151FED79650016851F']) {
    assert.equal(
      configs[id].baseConfigurationReference,
      'D0AC00000000000000000101',
    )
  }
  assert.equal(
    configs['504EC3141FED79650016851F'].buildSettings.DT_IOS_APS_ENVIRONMENT,
    'development',
  )
  assert.equal(
    configs['504EC3151FED79650016851F'].buildSettings.DT_IOS_APS_ENVIRONMENT,
    'production',
  )
})

test('Vite bundles the public iOS configuration without ASC or signing settings', t => {
  const { env, root } = fixture(t)
  const config = resolveIOSConfig(root, env)
  writeFileSync(
    path.join(root, 'index.html'),
    '<script type="module" src="/main.js"></script>',
  )
  writeFileSync(
    path.join(root, 'main.js'),
    'document.body.textContent = JSON.stringify(import.meta.env)',
  )
  writeFileSync(path.join(root, 'vite.config.mjs'), 'export default {}')
  execFileSync(
    process.execPath,
    [
      path.join(repo, 'node_modules/vite/bin/vite.js'),
      'build',
      '--mode',
      'selfhosted',
    ],
    {
      cwd: root,
      env: { ...process.env, ...config.env },
      stdio: 'pipe',
    },
  )
  const assets = path.join(root, 'dist/assets')
  const bundled = readdirSync(assets)
    .map(file => readFileSync(path.join(assets, file), 'utf8'))
    .join('\n')
  assert.ok(bundled.includes(config.env.VITE_APP_IOS_CLIENT_ID))
  assert.ok(bundled.includes(env.VITE_APP_API_URL))
  for (const privateValue of [
    env.ASC_KEY_ID,
    env.ASC_ISSUER_ID,
    env.ASC_KEY_PATH,
    env.IOS_TEAM_ID,
    env.IOS_PROFILE_APP,
  ]) {
    assert.ok(
      !bundled.includes(privateValue),
      'Non-VITE configuration leaked into web assets',
    )
  }
})

test('a native version bump updates Android without replacing iOS build variables', t => {
  const { root } = fixture(t)
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
  writeFileSync(
    path.join(root, 'package-lock.json'),
    JSON.stringify({
      version: pkg.version,
      packages: { '': { version: pkg.version } },
    }),
  )
  mkdirSync(path.join(root, 'android/app'), { recursive: true })
  mkdirSync(path.join(root, 'ios/App/App.xcodeproj'), { recursive: true })
  mkdirSync(path.join(root, 'node_modules/.bin'), { recursive: true })
  writeFileSync(
    path.join(root, 'android/app/build.gradle'),
    'versionCode 9\nversionName "1.4.3"\n',
  )
  writeFileSync(path.join(root, 'capacitor.config.json'), '{}')
  const projectPath = 'ios/App/App.xcodeproj/project.pbxproj'
  const before = readFileSync(path.join(repo, projectPath), 'utf8')
  writeFileSync(path.join(root, projectPath), before)
  writeFileSync(
    path.join(root, 'ios/App/App/Info.plist'),
    readFileSync(path.join(repo, 'ios/App/App/Info.plist')),
  )
  symlinkSync(
    path.join(repo, 'node_modules/.bin/capacitor-set-version'),
    path.join(root, 'node_modules/.bin/capacitor-set-version'),
  )
  assert.equal(
    updateVersion('patch', { root, native: true }),
    '1.4.4+upstream.1.2.78',
  )
  assert.equal(readFileSync(path.join(root, projectPath), 'utf8'), before)
  assert.match(
    readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8'),
    /versionCode 10\nversionName "1.4.4"/,
  )
})

test('the real dev server blocks private files and raw imports while serving public files', async t => {
  const { root } = fixture(t)
  mkdirSync(path.join(root, '.secrets/ios'), { recursive: true })
  const marker = 'DUMMY_IOS_PRIVATE_DATA_DO_NOT_SERVE'
  const privateFiles = [
    '.env.ios.local',
    '.env',
    '.secrets/ios/AuthKey.p8',
    'AuthKey.p8',
    'Distribution.p12',
    'ios/App/Config.local.xcconfig',
  ]
  for (const file of privateFiles) writeFileSync(path.join(root, file), marker)
  writeFileSync(path.join(root, 'safe.txt'), 'public fixture')
  const config = productionConfig({ command: 'serve', mode: 'selfhosted' })
  const server = await createServer({
    ...config,
    root,
    configFile: false,
    logLevel: 'silent',
    server: { ...config.server, host: '127.0.0.1', port: 0 },
  })
  try {
    await server.listen()
    const base = `http://127.0.0.1:${server.httpServer.address().port}`
    for (const file of privateFiles) {
      for (const route of [
        `/${file}`,
        `/${file}?raw`,
        `/@fs${path.join(root, file)}`,
      ]) {
        const response = await fetch(`${base}${route}`)
        assert.equal(response.status, 403, route)
        assert.ok(!(await response.text()).includes(marker), route)
      }
    }
    const publicResponse = await fetch(`${base}/safe.txt`)
    assert.equal(publicResponse.status, 200)
    assert.equal(await publicResponse.text(), 'public fixture')
  } finally {
    await server.close()
  }
})
