import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import react from '@vitejs/plugin-react-swc'
import React, { useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { act, create } from 'react-test-renderer'
import ShallowRenderer from 'react-test-renderer/shallow.js'
import { build, createServer } from 'vite'

import productionConfig from '../vite.config.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const storage = new Map()
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key),
}
globalThis.window = {
  localStorage,
  location: {
    hostname: 'dt.tiaui.co',
    href: 'https://dt.tiaui.co/login',
    search: '',
    hash: '',
  },
}
globalThis.document = {
  documentElement: { lang: '', dir: '', getAttribute: () => null },
  cookie: '',
}
Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: {
    languages: ['zh-Hant-TW', 'en-US'],
    language: 'zh-Hant-TW',
    userAgent: 'node',
  },
})
const requests = []
globalThis.fetch = async path => {
  requests.push(path)
  assert.match(path, /^\/locales\/[a-zA-Z-]+\/[a-z]+\.json$/)
  try {
    return new Response(await readFile(`${root}public${path}`), {
      headers: { 'content-type': 'application/json' },
    })
  } catch {
    return new Response('', { status: 404 })
  }
}
const server = await createServer({
  configFile: false,
  root,
  plugins: [
    react(),
    {
      name: 'responsive-query-fixture',
      enforce: 'pre',
      resolveId(source, importer) {
        if (
          importer?.endsWith('/CalendarDual.jsx') &&
          source.endsWith('/queries/UserQueries')
        )
          return '\0calendar-users-fixture'
        if (source.endsWith('/common/AppModal')) return '\0modal-shell-fixture'
        if (source.endsWith('/useResponsiveQuery'))
          return '\0responsive-query-fixture'
      },
      load(id) {
        if (id === '\0calendar-users-fixture')
          return `export const useUserProfile = () => ({ data: null }); export const useCircleMembers = () => ({ data: { res: [] } })`
        if (id === '\0modal-shell-fixture')
          return `import React from 'react'; export default ({ children }) => React.createElement(React.Fragment, null, children)`
        if (id === '\0responsive-query-fixture')
          return 'export const useResponsiveQuery = () => false'
      },
    },
  ],
  logLevel: 'silent',
  resolve: { alias: { '@': `${root}src` } },
  define: { 'import.meta.env.DEV': false },
  server: { middlewareMode: true, watch: null },
})
after(() => server.close())
const load = path => server.ssrLoadModule(`/src/${path}`)
const { default: i18n } = await load('i18n/config.js')
if (!i18n.isInitialized)
  await new Promise(resolve => i18n.on('initialized', resolve))
const { translate } = await load('i18n/translate.js')
const { TIME_UNITS } = await load('utils/DurationUtils.js')
const formats = await load('i18n/formatters.js')
const { getSavedLanguage, normalizeLanguage } = await load('i18n/languages.js')
const { parseRepeatV2 } = await load('views/components/CustomParsers.js')
const { useProjectFilter } = await load(
  'views/Chores/hooks/useProjectFilter.js',
)
const { DATE_FORMATS, LocalizationProvider, useLocalization } = await load(
  'contexts/LocalizationContext.jsx',
)
const { getRecurrentChipText } = await load('utils/ChoreCardHelpers.jsx')

// These tests share the application's singleton i18next instance and run sequentially.
test('Taiwan language aliases and saved preference take priority', () => {
  for (const alias of ['zh-TW', 'zh_Hant_TW', 'zh-Hant', 'zh-Hant-TW'])
    assert.equal(normalizeLanguage(alias), 'zh-TW')
  assert.equal(normalizeLanguage('en-US'), 'en')
  storage.set('language', JSON.stringify('en'))
  storage.set('i18nextLng', 'zh-CN')
  assert.equal(getSavedLanguage(), 'en')
  storage.clear()
  assert.equal(i18n.resolvedLanguage, 'zh-TW')
})

test('brand names remain unchanged in Taiwan search copy', async () => {
  await i18n.changeLanguage('zh-TW')
  assert.equal(
    i18n.t('searchBar.placeholder', { ns: 'chores' }),
    '搜尋 Donetiaui',
  )
})

test('Taiwan import validation localizes JSON, task field, and recurrence errors', async () => {
  await i18n.changeLanguage('zh-TW')
  const { parseTaskImportDocument, resolveTaskImport } = await load(
    'utils/taskImport/parseTaskImport.js',
  )
  const malformed = parseTaskImportDocument('{ invalid JSON')
  const template = parseTaskImportDocument(
    JSON.stringify({
      format: 'donetick',
      version: 2,
      tasks: [
        { title: '測試任務', misplaced: true },
        { title: '測試重複規則', repeat: 'whenever' },
      ],
    }),
  )
  const issues = [...malformed.errors, ...resolveTaskImport(template).errors]
  assert.deepEqual(
    issues.map(issue =>
      i18n.t(`bulkImport.errors.${issue.code}`, {
        ns: 'chores',
        ...issue.values,
      }),
    ),
    [
      '請確認範本是有效的 JSON。',
      '不支援的欄位：misplaced。',
      '不支援重複規則「whenever」。請使用完整且支援的寫法，例如 every 2 weeks。',
    ],
  )
})

test('Taiwan copy preserves Donetiaui throughout every catalog and uses traditional empty states', async () => {
  const flatten = (value, prefix = '') =>
    Object.entries(value).flatMap(([key, text]) =>
      typeof text === 'string'
        ? [[`${prefix}${key}`, text]]
        : flatten(text, `${prefix}${key}.`),
    )
  for (const ns of i18n.options.ns) {
    const en = JSON.parse(await readFile(`${root}public/locales/en/${ns}.json`))
    const tw = Object.fromEntries(
      flatten(
        JSON.parse(await readFile(`${root}public/locales/zh-TW/${ns}.json`)),
      ),
    )
    for (const [key, text] of flatten(en)) {
      if (text.includes('Donetiaui'))
        assert.ok(tw[key]?.includes('Donetiaui'), `${ns}.${key}: ${tw[key]}`)
    }
    for (const [key, text] of Object.entries(tw))
      assert.doesNotMatch(
        text,
        /[还没奖请赎标为务厨账单这筛选东设历]|頓尼克|多尼提克|多尼蒂克|頓蒂克/,
        `${ns}.${key}: ${text}`,
      )
  }
})

test('all Taiwan templates localize content and import without changing schedules or IDs', async () => {
  await i18n.changeLanguage('zh-TW')
  const { filterTaskTemplates, getTaskTemplates, templateImportText } =
    await load('data/taskTemplates.js')
  const { parseTaskImportDocument, resolveTaskImport } = await load(
    'utils/taskImport/parseTaskImport.js',
  )
  const { parseRepeatExpression } = await load(
    'utils/taskImport/parseRepeatExpression.js',
  )
  const source = getTaskTemplates('en')
  const templates = getTaskTemplates('zh-TW')
  assert.equal(templates.length, 39)
  assert.equal(
    templates.reduce(
      (count, template) => count + template.document.tasks.length,
      0,
    ),
    282,
  )
  for (const [index, template] of templates.entries()) {
    const original = source[index]
    assert.equal(template.id, original.id)
    assert.equal(template.category, original.category)
    assert.match(template.name, /[\u3400-\u9fff]/)
    assert.match(template.description, /[\u3400-\u9fff]/)
    for (const capability of template.capabilities ?? []) {
      assert.match(capability.label, /[\u3400-\u9fff]/)
      assert.match(capability.description, /[\u3400-\u9fff]/)
    }
    for (const [taskIndex, task] of template.document.tasks.entries()) {
      assert.match(task.title, /[\u3400-\u9fff]/)
      if (task.description) assert.match(task.description, /[\u3400-\u9fff]/)
      assert.equal(task.repeat, original.document.tasks[taskIndex].repeat)
      assert.equal(
        task.capability,
        original.document.tasks[taskIndex].capability,
      )
      assert.match(
        getRecurrentChipText(parseRepeatExpression(task.repeat).result),
        /[\u3400-\u9fff]/,
      )
    }
    const document = parseTaskImportDocument(
      templateImportText(
        template,
        template.document.tasks.map((_, i) => i),
      ),
    )
    assert.deepEqual(document.errors, [])
    const resolved = resolveTaskImport(document, {
      instances: [{ item: 'My custom name' }],
      referenceDate: new Date('2026-12-08T12:00:00'),
    })
    assert.deepEqual(resolved.errors, [], template.id)
    assert.equal(resolved.tasks.length, original.document.tasks.length)
    assert.ok(
      resolved.tasks.every(task => task.title.includes('My custom name')),
    )
  }
  assert.equal(filterTaskTemplates('廚房', 'all', 'zh-TW')[0].id, 'home-reset')
  assert.equal(getTaskTemplates('en')[0].name, 'Morning routine')
})

test('plural counts and localized date/unit/ordinal formatting', async () => {
  await i18n.changeLanguage('en')
  assert.equal(
    translate('showResult', { value1: 1, count: 1 }),
    'Show 1 result',
  )
  assert.equal(
    translate('showResult', { value1: 2, count: 2 }),
    'Show 2 results',
  )
  assert.equal(formats.formatOccurrence(1), '1st')
  assert.equal(formats.formatOccurrence(2), '2nd')
  assert.equal(formats.formatOccurrence(3), '3rd')
  assert.equal(formats.formatOccurrence(11), '11th')
  assert.equal(formats.formatUnit('days', 1), 'day')
  await i18n.changeLanguage('zh-TW')
  for (const count of [0, 1, 2])
    assert.equal(
      translate('showResult', { value1: count, count }),
      `顯示 ${count} 筆結果`,
    )
  assert.equal(formats.formatOccurrence(2), '第2次')
  assert.equal(formats.formatOccurrence(-1, 'weekdayOccurrence'), '最後一個')
  assert.equal(formats.formatWeekday('monday'), '星期一')
  assert.equal(formats.formatMonth('december'), '12月')
  assert.equal(formats.formatDuration(3661), '1小時 1分 1秒')
  assert.equal(
    formats.formatDate('2026-12-02', 'MMMM D, YYYY'),
    '2026年12月2日',
  )
  assert.equal(formats.formatDate('2026-12-02', 'YYYY-MM-DD'), '2026-12-02')
  assert.equal(formats.formatRole('admin'), '管理員')
  assert.equal(formats.formatConnectionState('connected'), '已連線')
})

test('production bundle localizes task group weekdays and relative due times', async t => {
  const result = await build({
    configFile: false,
    root,
    logLevel: 'silent',
    resolve: productionConfig({ command: 'build', mode: 'selfhosted' }).resolve,
    define: { 'import.meta.env.DEV': false },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: `${root}tests/fixtures/date-localization.js`,
        formats: ['es'],
      },
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
  const output = (Array.isArray(result) ? result[0] : result).output
  const chunk = output.find(file => file.type === 'chunk' && file.isEntry)
  const bundled = await import(
    `data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`
  )
  const bundledI18n = bundled.i18n
  if (!bundledI18n.isInitialized)
    await new Promise(resolve => bundledI18n.on('initialized', resolve))
  const originalNow = bundled.moment.now
  bundled.moment.now = () => Date.parse('2026-12-04T12:00:00')
  const chore = {
    id: 1,
    nextDueDate: '2026-12-02T12:00:00',
    priority: 1,
    status: 0,
  }
  try {
    await bundledI18n.changeLanguage('zh-TW')
    bundled.createDateFormatter('YYYY-MM-DD', 'h:mm A', 1)
    const group = bundled.ChoresGrouper('due_date', [chore])[0].name
    const due = bundled.getDueDateChipText(chore.nextDueDate, chore)
    t.diagnostic(
      JSON.stringify({ language: bundledI18n.resolvedLanguage, group, due }),
    )
    assert.equal(group, '12/2（星期三）')
    const tomorrow = { ...chore, id: 2, nextDueDate: '2026-12-03T12:00:00' }
    assert.deepEqual(
      bundled
        .ChoresGrouper('due_date', [chore, tomorrow])
        .map(group => group.name),
      ['12/2（星期三）', '12/3（星期四）'],
    )
    assert.equal(due, '2 天前')
    const unplanned = { ...chore, id: 3, nextDueDate: null }
    for (const grouping of ['default', 'due_date']) {
      assert.equal(
        bundled.ChoresGrouper(grouping, [unplanned])[0].name,
        '隨時皆可',
      )
    }
    assert.equal(bundled.getDueDateChipText(null, unplanned), '未設定截止日期')
    assert.equal(
      bundled.ChoresGrouper('priority', [chore])[0].name,
      '優先順序 1',
    )
    const labeled = { ...chore, labelsV2: [{ id: 1, name: 'Today' }] }
    assert.equal(bundled.ChoresGrouper('labels', [labeled])[0].name, 'Today')
    const fiveDays = { ...chore, nextDueDate: '2026-12-09T12:00:00' }
    assert.equal(
      bundled.getDueDateChipText(fiveDays.nextDueDate, fiveDays),
      '5 天後',
    )
    const tonight = { ...chore, nextDueDate: '2026-12-04T21:00:00' }
    assert.equal(
      bundled.getDueDateChipText(tonight.nextDueDate, tonight, 'h:mm A'),
      '今晚 09:00',
    )
    assert.equal(
      bundled.getDueDateChipText(tonight.nextDueDate, tonight, 'HH:mm'),
      '今天 21:00',
    )
    const tomorrowNight = { ...chore, nextDueDate: '2026-12-05T21:00:00' }
    assert.equal(
      bundled.getDueDateChipText(
        tomorrowNight.nextDueDate,
        tomorrowNight,
        'h:mm A',
      ),
      '明晚 09:00',
    )
    const dayOnly = { ...chore, nextDueDate: '2026-12-04T23:59:59' }
    assert.equal(
      bundled.getDueDateChipText(dayOnly.nextDueDate, dayOnly, 'h:mm A'),
      '今天',
    )

    assert.ok(bundled.moment.locales().includes('zh-tw'))

    // Cached global Moment settings must not override the selected UI language.
    bundled.moment.locale('en')
    assert.equal(
      bundled.ChoresGrouper('due_date', [chore])[0].name,
      '12/2（星期三）',
    )
    assert.equal(bundled.getDueDateChipText(chore.nextDueDate, chore), '2 天前')

    await bundledI18n.changeLanguage('en')
    assert.equal(
      bundled.ChoresGrouper('due_date', [unplanned])[0].name,
      'Anytime',
    )
    assert.equal(
      bundled.getDueDateChipText(tonight.nextDueDate, tonight, 'h:mm A'),
      'Today 9:00 PM',
    )
    assert.equal(
      bundled.ChoresGrouper('due_date', [chore])[0].name,
      'Wednesday, Dec 2',
    )
    assert.match(
      bundled.getDueDateChipText(chore.nextDueDate, chore),
      /2 days ago/,
    )
  } finally {
    bundled.moment.now = originalNow
  }
})

test('shared option getters resolve their label in the current language', async () => {
  await i18n.changeLanguage('en')
  const values = TIME_UNITS.map(option => option.value)
  const english = TIME_UNITS.map(option => option.label)
  await i18n.changeLanguage('zh-TW')
  assert.notDeepEqual(
    TIME_UNITS.map(option => option.label),
    english,
  )
  assert.deepEqual(
    TIME_UNITS.map(option => option.value),
    values,
  )
  assert.equal(
    translate('couldNotBeSkipped', { count: 2 }),
    '有 2 項任務無法略過。',
  )
  assert.equal(translate('formatting.strategy.least_completed'), '完成次數最少')
})

test('English fallback works for other locales without fetching nonexistent app catalogs', async () => {
  await i18n.changeLanguage('de')
  assert.equal(translate('controls.noOptions'), 'No options')
  assert.ok(!requests.some(path => path === '/locales/de/app.json'))
  await i18n.changeLanguage('zh-TW')
  assert.equal(translate('controls.noOptions'), '沒有可選項目')
})

test('parser labels translate while scheduling codes and entered content stay unchanged', async () => {
  for (const input of [
    'Water plants every 2 weeks',
    'Clean every Monday and Thursday',
    'Check 1st of January and March',
    'Pay first Monday of the month',
    'Pay first and last Monday of the month',
  ]) {
    await i18n.changeLanguage('en')
    const en = parseRepeatV2(input)
    await i18n.changeLanguage('zh-TW')
    const tw = parseRepeatV2(input)
    assert.ok(en.result, input)
    const data = value => ({
      ...value.result,
      frequencyMetadata: {
        ...value.result.frequencyMetadata,
        time: 'same-time',
      },
    })
    assert.deepEqual(data(tw), data(en), input)
    assert.equal(tw.cleanedSentence, en.cleanedSentence)
    assert.notEqual(tw.name, en.name)
    assert.doesNotMatch(
      tw.name,
      /Monday|Thursday|January|March|weeks|first|last/,
    )
  }
  const chore = {
    frequencyType: 'days_of_the_week',
    frequencyMetadata: { days: ['monday', 'thursday'] },
  }
  assert.match(getRecurrentChipText(chore), /一.*四/)
  assert.match(
    getRecurrentChipText({
      frequencyType: 'day_of_the_month',
      frequency: 31,
      frequencyMetadata: { months: ['january', 'march'] },
    }),
    /31/,
  )
})

test('language changes update mounted memoized options without resetting entered text or selection', async () => {
  await i18n.changeLanguage('en')
  const projects = [{ id: 'p1', name: 'My garden' }]
  let latest
  function Probe() {
    const project = useProjectFilter(projects)
    const [draft, setDraft] = useState('使用者輸入的任務')
    latest = { ...project, draft, setDraft }
    return React.createElement(
      'span',
      null,
      project.projectsWithDefault[0].name,
    )
  }
  let view
  await act(async () => {
    view = create(
      React.createElement(MemoryRouter, null, React.createElement(Probe)),
    )
  })
  assert.equal(view.toJSON().children[0], 'Default Project')
  await act(async () => latest.setDraft('台灣的自訂任務'))
  await act(async () => i18n.changeLanguage('zh-TW'))
  assert.equal(view.toJSON().children[0], '預設專案')
  assert.equal(latest.draft, '台灣的自訂任務')
  assert.equal(latest.projectsWithDefault[1].name, 'My garden')
  assert.equal(latest.projectsWithDefault[0].id, 'default')
  await act(async () => view.unmount())
})

test('boolean thing controls keep API values while rendering translated labels', async () => {
  await i18n.changeLanguage('zh-TW')
  const { default: CreateThingModal } = await load(
    'views/Modals/Inputs/CreateThingModal.jsx',
  )
  const renderer = new ShallowRenderer()
  let saved
  renderer.render(
    React.createElement(CreateThingModal, {
      isOpen: true,
      onClose: () => {},
      onSave: value => {
        saved = value
      },
      currentThing: {
        id: 7,
        name: 'Test switch',
        type: 'boolean',
        state: 'false',
      },
    }),
  )
  const elements = output => {
    if (!React.isValidElement(output)) return []
    return [
      output,
      ...React.Children.toArray(output.props.children).flatMap(elements),
    ]
  }
  const types = elements(renderer.getRenderOutput()).filter(
    node =>
      ['text', 'number', 'boolean'].includes(node.props.value) &&
      typeof node.props.children === 'string',
  )
  assert.deepEqual(
    types.map(node => [node.props.value, node.props.children]),
    [
      ['text', '文字'],
      ['number', '數字'],
      ['boolean', '布林值'],
    ],
  )
  const options = elements(renderer.getRenderOutput()).filter(
    node => node.props.value === 'true' || node.props.value === 'false',
  )
  assert.ok(
    options.some(
      node => node.props.value === 'true' && node.props.children === '是',
    ),
  )
  const selector = elements(renderer.getRenderOutput()).find(
    node => node.props.value === 'false' && node.props.onChange,
  )
  selector.props.onChange(null, 'true')
  const form = elements(renderer.getRenderOutput()).find(
    node => node.type === 'form',
  )
  form.props.onSubmit({ preventDefault() {} })
  assert.deepEqual(saved, {
    id: 7,
    name: 'Test switch',
    type: 'boolean',
    state: 'true',
  })
  renderer.unmount()
})

test('regional preferences persist and the rendered calendar keeps numeric day labels', async () => {
  storage.clear()
  await i18n.changeLanguage('zh-TW')
  const { default: CalendarMonthly } = await load(
    'views/components/CalendarMonthly.jsx',
  )
  let settings
  function Probe() {
    settings = useLocalization()
    return null
  }
  let view
  await act(async () => {
    view = create(
      React.createElement(
        LocalizationProvider,
        null,
        React.createElement(Probe),
      ),
    )
  })
  assert.equal(settings.dateFormat, DATE_FORMATS.YMD)
  assert.equal(
    settings.fmt.date('2026-12-02', DATE_FORMATS.LONG),
    '2026年12月2日',
  )
  await act(async () => settings.setLanguage('en'))
  assert.equal(settings.dateFormat, DATE_FORMATS.YMD)
  assert.equal(document.documentElement.lang, 'en')
  await act(async () => settings.setLanguage('zh-TW'))
  await act(async () =>
    view.update(
      React.createElement(
        LocalizationProvider,
        null,
        React.createElement(Probe),
        React.createElement(CalendarMonthly, {
          chores: [],
          onDateChange: () => {},
        }),
      ),
    ),
  )
  const tiles = view.root.findAll(
    node => node.type === 'abbr' && node.parent?.type === 'button',
  )
  assert.ok(tiles.some(node => node.children[0] === '2'))
  assert.ok(tiles.every(node => /^\d+$/.test(node.children[0])))
  await act(async () => view.unmount())
})

test('all calendar grids show numeric days including adjacent months', async t => {
  t.mock.timers.enable({
    apis: ['Date'],
    now: new Date('2026-12-08T12:00:00+08:00').getTime(),
  })
  storage.clear()
  await i18n.changeLanguage('zh-TW')
  for (const path of [
    'views/components/DueDatePickerModal.jsx',
    'views/components/CalendarMonthly.jsx',
  ]) {
    await t.test(path, async () => {
      const { default: Component } = await load(path)
      const html = renderToStaticMarkup(
        React.createElement(
          CacheProvider,
          { value: createCache({ key: 'calendar-test' }) },
          React.createElement(
            MemoryRouter,
            null,
            React.createElement(
              LocalizationProvider,
              null,
              React.createElement(Component, {
                open: true,
                dueDateOnly: '2026-12-08',
                chores: [],
                onDateChange: () => {},
                onClose: () => {},
                onApply: () => {},
              }),
            ),
          ),
        ),
      )
      if (path.endsWith('DueDatePickerModal.jsx')) {
        const buttons = [
          ...html.matchAll(
            /<button\b[^>]*data-day="[^"]+"[^>]*>[\s\S]*?<\/button>/g,
          ),
        ]
        const labels = buttons
          .map(match => match[0].replace(/<[^>]+>/g, '').trim())
          .filter(Boolean)
        assert.ok(labels.length >= 28, `${path}: expected a full calendar grid`)
        assert.ok(
          labels.every(label => /^\d+$/.test(label)),
          `${path}: ${labels.join(', ')}`,
        )
      } else {
        const buttons = [
          ...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g),
        ].filter(match =>
          match[0].includes('react-calendar__month-view__days__day'),
        )
        const labels = buttons
          .flatMap(match => [
            ...match[0].matchAll(/<abbr[^>]*>([^<]+)<\/abbr>/g),
          ])
          .map(match => match[1])
        assert.ok(labels.length >= 28, `${path}: expected a full calendar grid`)
        assert.ok(
          labels.every(label => /^\d+$/.test(label)),
          `${path}: ${labels.join(', ')}`,
        )
        assert.ok(buttons.some(match => match[0].includes('neighboringMonth')))
      }
    })
  }
})
