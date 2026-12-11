import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const flatten = (data, prefix = '') =>
  Object.fromEntries(
    Object.entries(data).flatMap(([key, value]) =>
      value && typeof value === 'object'
        ? Object.entries(flatten(value, `${prefix}${key}.`))
        : [[`${prefix}${key}`, value]],
    ),
  )
const placeholders = value =>
  [...new Set(value.match(/{{[^}]+}}/g) || [])].sort()
// Product names, protocol terms, and examples that must retain their input syntax.
const sharedEnglish = new Set([
  'app.json.appStore',
  'app.json.asap',
  'app.json.august1stAt12pm',
  'app.json.chatID',
  'app.json.delete_d6f563',
  'app.json.dockerHub',
  'app.json.doneticktiauibot',
  'app.json.everyTuesdayAndThursday',
  'app.json.favoroLLC',
  'app.json.github',
  'app.json.homeAssistant',
  'app.json.important_4b6d6a',
  'app.json.kb',
  'app.json.legalDonetickCom',
  'app.json.nextWeek',
  'app.json.reddit',
  'app.json.supportDonetickCom',
  'app.json.urgent',
  'app.json.webhook',
  'chores.json.taskEditor.kb',
  'common.json.kbSize',
  'common.json.search.escape',
  'common.json.userMenu.planPlus',
  'settings.json.accountSettings.plus',
  'settings.json.accountSettings.providerGoogle',
  'settings.json.bridge.title',
  'settings.json.connection.httpStatus',
  'settings.json.connection.officialServer',
  'settings.json.notifications.chatId',
  'settings.json.overview.sections.bridge.title',
])
const namespaces = (await readdir(`${root}public/locales/en`)).filter(name =>
  name.endsWith('.json'),
)
let messages = 0
for (const namespace of namespaces) {
  const en = flatten(
    JSON.parse(await readFile(`${root}public/locales/en/${namespace}`, 'utf8')),
  )
  const tw = flatten(
    JSON.parse(
      await readFile(`${root}public/locales/zh-TW/${namespace}`, 'utf8'),
    ),
  )
  assert.deepEqual(
    Object.keys(tw).sort(),
    Object.keys(en).sort(),
    `${namespace}: translation keys differ`,
  )
  for (const key of Object.keys(en)) {
    if (typeof en[key] !== 'string') continue
    assert.equal(
      typeof tw[key],
      'string',
      `${namespace}.${key}: translation must be a string`,
    )
    assert.ok(tw[key].trim(), `${namespace}.${key}: empty translation`)
    if (
      /[A-Za-z]{2}/.test(en[key].replace(/{{[^}]+}}/g, '')) &&
      !sharedEnglish.has(`${namespace}.${key}`)
    ) {
      assert.notEqual(
        tw[key],
        en[key],
        `${namespace}.${key}: untranslated English`,
      )
    }
    assert.deepEqual(
      placeholders(tw[key]),
      placeholders(en[key]),
      `${namespace}.${key}: interpolation differs`,
    )
    assert.doesNotMatch(
      tw[key],
      /默認|自定義|賬戶|帳戶|設置|軟件|網絡|視頻|點擊|令牌|歸檔|鏈接/,
      `${namespace}.${key}: use Taiwan wording`,
    )
    messages++
  }
}
console.log(
  `Verified ${messages} Taiwan translations across ${namespaces.length} namespaces.`,
)
