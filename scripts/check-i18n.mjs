import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Linter } from 'eslint'

const root = fileURLToPath(new URL('../', import.meta.url))
const flatten = (data, prefix = '') =>
  Object.fromEntries(
    Object.entries(data).flatMap(([key, value]) =>
      typeof value === 'object'
        ? Object.entries(flatten(value, `${prefix}${key}.`))
        : [[`${prefix}${key}`, value]],
    ),
  )
const placeholders = value =>
  [...new Set(value.match(/{{[^}]+}}/g) || [])].sort()
const messages = {}
for (const namespace of ['common', 'settings', 'chores', 'app']) {
  const en = flatten(
    JSON.parse(
      await readFile(`${root}public/locales/en/${namespace}.json`, 'utf8'),
    ),
  )
  const tw = flatten(
    JSON.parse(
      await readFile(`${root}public/locales/zh-TW/${namespace}.json`, 'utf8'),
    ),
  )
  assert.deepEqual(
    Object.keys(tw).sort(),
    Object.keys(en).sort(),
    `${namespace}: translation keys differ`,
  )
  for (const key of Object.keys(en)) {
    assert.ok(
      typeof tw[key] === 'string' && tw[key].trim(),
      `${namespace}.${key}: empty translation`,
    )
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
  }
  messages[namespace] = en
}

// Intentional brand names, priority codes, keyboard/version prefixes, and English parser examples.
const rawTextAllowed = new Set([
  'Done',
  'tick',
  'Donetick',
  'Android',
  'Telegram',
  'Pushover',
  'P',
  'P1',
  'P2',
  'P3',
  'P4',
  'V',
  'tomorrow',
  'daily',
  'weekly',
  'monthly',
  'yearly',
])
const displayAttributes = new Set([
  'title',
  'label',
  'placeholder',
  'alt',
  'aria-label',
  'helperText',
  'description',
  'tooltip',
])
const linter = new Linter()
let sources = 0
const failures = []
const exists = (key, ns) =>
  key in messages[ns] ||
  `${key}_other` in messages[ns] ||
  `${key}_ordinal_other` in messages[ns]
linter.defineRule('localized-ui', {
  create(context) {
    return {
      JSXText(node) {
        const text = node.value.replace(/\s+/g, ' ').trim()
        if (/[a-z]/i.test(text) && !rawTextAllowed.has(text))
          context.report({ node, message: `Untranslated UI text: ${text}` })
      },
      JSXAttribute(node) {
        const value = node.value?.value
        if (
          displayAttributes.has(node.name.name) &&
          typeof value === 'string' &&
          /[a-z]{3}/i.test(value) &&
          !/^(?:https?:|@|image\/)/.test(value) &&
          !rawTextAllowed.has(value)
        ) {
          context.report({
            node,
            message: `Untranslated ${node.name.name}: ${value}`,
          })
        }
      },
      CallExpression(node) {
        if (
          node.callee.name !== 'translate' ||
          typeof node.arguments[0]?.value !== 'string'
        )
          return
        const key = node.arguments[0].value
        const ns =
          node.arguments[1]?.properties?.find(prop => prop.key?.name === 'ns')
            ?.value?.value || 'app'
        const value =
          messages[ns]?.[key] ||
          messages[ns]?.[`${key}_other`] ||
          messages[ns]?.[`${key}_ordinal_other`]
        const options = node.arguments[1]?.properties || []
        if (
          typeof value === 'string' &&
          !options.some(prop => prop.type === 'SpreadElement')
        ) {
          const supplied = options.map(
            prop => prop.key?.name || prop.key?.value,
          )
          for (const token of value.matchAll(/{{([^}]+)}}/g)) {
            if (!supplied.includes(token[1]))
              context.report({
                node,
                message: `Missing interpolation ${token[1]} for ${key}`,
              })
          }
        }
        if (messages[ns] && !exists(key, ns))
          context.report({ node, message: `Missing ${ns} translation: ${key}` })
      },
    }
  },
})
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`
    if (entry.isDirectory()) await scan(path)
    else if (/\.jsx?$/.test(entry.name)) {
      const results = linter.verify(
        await readFile(path, 'utf8'),
        {
          parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            ecmaFeatures: { jsx: true },
          },
          rules: { 'localized-ui': 'error' },
        },
        { allowInlineConfig: false },
      )
      if (results.length)
        failures.push(
          `${path.slice(root.length)}\n${results.map(r => `${r.line}:${r.column} ${r.message}`).join('\n')}`,
        )
      sources++
    }
  }
}
await scan(`${root}src`)
assert.equal(failures.length, 0, failures.join('\n'))
console.log(
  `i18n: ${sources} source files checked; ${Object.values(messages).reduce((sum, ns) => sum + Object.keys(ns).length, 0)} matching English / Taiwan Chinese messages.`,
)
