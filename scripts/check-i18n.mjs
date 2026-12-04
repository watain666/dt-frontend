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
