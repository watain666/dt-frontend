import { readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'
const releaseVersion = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
).version

test.use({ timezoneId: 'Asia/Taipei' })

const profile = {
  id: 1,
  username: 'overview-fixture',
  displayName: '測試成員',
  circleID: 1,
  role: 'admin',
  userType: 0,
  timezone: 'Asia/Taipei',
  expiration: '2099-01-01T00:00:00Z',
}
const chore = {
  id: 101,
  name: '總覽測試任務',
  description: '',
  createdBy: 1,
  assignedTo: 1,
  assignees: [{ userId: 1 }],
  nextDueDate: new Date(Date.now() - 3_600_000).toISOString(),
  frequencyType: 'once',
  frequencyMetadata: {},
  isRolling: false,
  isPrivate: false,
  status: 0,
  priority: 1,
  labelsV2: [],
  subTasks: [],
  notification: true,
  notificationMetadata: {
    templates: [{ value: 0, unit: 'm' }],
    circleGroup: true,
    circleGroupID: -5515932864,
  },
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('token', 'overview-fixture-token')
    localStorage.setItem('token_expiry', '2099-01-01T00:00:00Z')
    localStorage.setItem('language', JSON.stringify('zh-TW'))
    localStorage.setItem('i18nextLng', 'zh-TW')
    localStorage.setItem('offline_feature_enabled', 'false')
    localStorage.setItem('timezone', 'Asia/Taipei')
    localStorage.setItem('defaultView', 'home')
  })
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url())
    const endpoint = url.pathname.replace('/api/v1', '').replace(/\/$/, '')
    let body = { res: [] }
    if (endpoint === '/resource')
      body = { api_version: 'selfhosted-fixture', telegram_nudge_enabled: true }
    if (endpoint === '/users/profile') body = { res: profile }
    if (endpoint === '/circles') body = { res: { id: 1, name: '測試群組' } }
    if (endpoint === '/circles/members')
      body = { res: [{ ...profile, userId: 1, role: 'admin' }] }
    if (endpoint === '/chores') body = { res: [chore] }
    if (endpoint === '/chores/101') body = { res: chore }
    if (endpoint === '/chores/101/nudge') body = { sent: 1 }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    })
  })
  await page.route('https://**', route =>
    route.request().url().includes('/api/v1/')
      ? route.fallback()
      : route.abort(),
  )
})

test('self-hosted overview renders in Taiwan Chinese and links to tasks and search', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/home')
  await expect(page.getByText('有 1 個任務需要處理。')).toBeVisible()
  await expect(page.getByText('總覽測試任務').first()).toBeVisible()
  await expect(
    page.getByRole('link', { name: '總覽', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: '展開選單', exact: true }).click()
  await expect(page.getByText(`v${releaseVersion}`)).toBeVisible()
  await page.screenshot({
    path: '/tmp/donetick-overview-zh-TW.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: '搜尋', exact: true }).click()
  await expect(
    page.getByRole('combobox').or(page.getByRole('textbox')).first(),
  ).toBeVisible()
  expect(errors).toEqual([])
  await page.screenshot({
    path: '/tmp/donetick-search-zh-TW.png',
    fullPage: true,
  })
})

test('Taiwan upcoming filter keeps its translated title after navigation and reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.install({ time: new Date('2026-12-08T12:00:00+08:00') })
  await page.route('**/api/v1/chores/', route =>
    route.fulfill({
      json: {
        res: [
          {
            ...chore,
            name: '明天的任務',
            nextDueDate: '2026-12-09T12:00:00+08:00',
          },
        ],
      },
    }),
  )

  await page.goto('/home')
  await page.getByRole('button', { name: /即將到期/ }).click()
  await expect(page).toHaveURL(/\/chores\?filterId=coming-up$/)
  const title = page.getByText('即將到期', { exact: true })
  await expect(title).toBeVisible()
  await expect(page.getByText('明天的任務', { exact: true })).toBeVisible()
  await expect(page.getByText('+1 項', { exact: true })).toBeVisible()

  await page.reload()
  await expect(title).toBeVisible()
  await expect(page.getByText('明天的任務', { exact: true })).toBeVisible()
})

test('Taiwan startup copy appears before the app bundle loads', async ({
  page,
}) => {
  await page.route('**/assets/*.js', route => route.abort())
  await page.goto('/home')
  await expect(page.getByText('正在載入…', { exact: true })).toBeVisible()
  await expect(page.getByText('Getting things ready')).toBeHidden()
})

test('Taiwan resource pages localize project options and history empty state', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/projects')
  await page.getByRole('button', { name: '操作', exact: true }).click()
  await page.getByText('排序依據', { exact: true }).click()
  await expect(page.getByText('任務數量', { exact: true })).toBeVisible()
  await expect(page.getByText('建立時間', { exact: true })).toBeVisible()

  await page.goto('/things/23')
  await expect(page.getByText('尚無物品紀錄', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: '返回物品列表' })).toBeVisible()
})

test('Taiwan search result types and member task links use translated labels', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/home')
  await page.getByRole('button', { name: '搜尋', exact: true }).click()
  await page.getByPlaceholder('搜尋 Donetiaui').fill('總覽測試任務')
  await expect(
    page.getByRole('button', { name: '總覽測試任務 任務', exact: true }),
  ).toBeVisible()

  await page.goto('/chores?filterId=assignedTo:1')
  await expect(page.getByText('指派給 測試成員', { exact: true })).toBeVisible()
})

test('Taiwan bulk task confirmation displays a translated task count', async ({
  page,
}) => {
  await page.goto('/chores')
  await expect(page.getByText('總覽測試任務', { exact: true })).toBeVisible()
  await page.keyboard.press('Control+a')
  await page.getByRole('button', { name: '全選', exact: true }).click()
  await page.keyboard.press('Control+e')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('要刪除 1 項任務嗎？')
  await expect(dialog).toContainText('這項操作無法復原。')
  await dialog.getByRole('button', { name: '取消' }).click()
  await expect(page.getByText('總覽測試任務', { exact: true })).toBeVisible()
})

test('quick add retains reminder presets and sends the selected due time', async ({
  page,
}) => {
  let payload
  await page.route('**/api/v1/chores/', async route => {
    if (route.request().method() === 'POST') {
      payload = route.request().postDataJSON()
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ res: { ...chore, ...payload, id: 102 } }),
      })
    } else await route.fallback()
  })
  await page.goto('/home')
  await expect(page.getByText('總覽測試任務').first()).toBeVisible()
  await page
    .getByRole('button', { name: '新增任務', exact: true })
    .last()
    .click()
  await expect(
    page.getByRole('button', { name: '5 分鐘後', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: '5 分鐘後', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').first().fill('快速提醒測試')
  await dialog
    .getByRole('button', { name: /新增|建立/ })
    .last()
    .click()
  await expect.poll(() => payload).toBeTruthy()
  expect(payload.notification).toBe(true)
  expect(payload.notificationMetadata.templates).toEqual([
    { value: 0, unit: 'm' },
  ])
  expect(new Date(payload.nextDueDate).getTime()).toBeGreaterThan(Date.now())
})

test('Telegram nudge uses the self-hosted delivery channel', async ({
  page,
}) => {
  let payload
  await page.route('**/api/v1/chores/101/nudge', async route => {
    payload = route.request().postDataJSON()
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ sent: 1 }),
    })
  })
  await page.goto('/home')
  await expect(page.getByText('總覽測試任務').first()).toBeVisible()
  await page
    .getByRole('button', { name: /more|更多|選單/i })
    .last()
    .click()
  await page.getByText('傳送提醒', { exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '傳送提醒', exact: true }).click()
  await expect.poll(() => payload).toBeTruthy()
  expect(payload.delivery).toBe('telegram')
})

test('task notification editor preserves the configured Telegram group', async ({
  page,
}) => {
  await page.goto('/chores/101/edit')
  await expect(
    page.getByRole('checkbox', { name: '指定群組', exact: true }),
  ).toBeChecked()
  await expect(page.locator('input[value="-5515932864"]')).toBeVisible()
  await expect(page.getByText('Donetiaui 家庭代辦')).toBeVisible()
})

for (const viewport of [
  { name: 'desktop', width: 1280, height: 900, colorScheme: 'light' },
  { name: 'mobile', width: 390, height: 844, colorScheme: 'dark' },
  { name: 'narrow mobile', width: 320, height: 740, colorScheme: 'light' },
]) {
  test(`reminder presets keep spacing and control styling on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    })
    await page.emulateMedia({
      colorScheme: viewport.colorScheme,
      reducedMotion: 'reduce',
    })
    await page.addInitScript(scheme => {
      localStorage.setItem('joy-mode', scheme)
      localStorage.setItem('themeMode', JSON.stringify(scheme))
    }, viewport.colorScheme)
    await page.goto('/home')
    await expect(page.locator('html')).toHaveAttribute(
      'data-joy-color-scheme',
      viewport.colorScheme,
    )
    await expect(page.getByText('總覽測試任務').first()).toBeVisible()
    await page
      .getByRole('button', { name: '新增任務', exact: true })
      .last()
      .click()
    const dialog = page.getByRole('dialog')
    const preset = dialog.getByRole('button', { name: '5 分鐘後', exact: true })
    await expect(preset).toBeVisible()
    const inputBox = await dialog.locator('.task-input').boundingBox()
    const presetBox = await preset.boundingBox()
    expect(presetBox.y - inputBox.y - inputBox.height).toBeGreaterThanOrEqual(8)
    const control = dialog.getByRole('button', {
      name: '截止時間',
      exact: true,
    })
    const readStyle = element => {
      const style = getComputedStyle(element)
      const labelStyle = getComputedStyle(
        element.querySelector('.MuiTypography-root') || element,
      )
      return {
        labelColor: labelStyle.color,
        fontSize: labelStyle.fontSize,
        fontWeight: labelStyle.fontWeight,
        radius: style.borderRadius,
        border: style.borderTopStyle,
        borderWidth: style.borderTopWidth,
        borderColor: style.borderTopColor,
        background: style.backgroundColor,
        height: element.getBoundingClientRect().height,
      }
    }
    const presetStyle = await preset.evaluate(readStyle)
    const controlStyle = await control.evaluate(readStyle)
    expect(presetStyle).toEqual(controlStyle)
    const buttons = await dialog
      .getByRole('button', { name: /^(5 分鐘後|30 分鐘後|今晚|明早|明晚)$/ })
      .all()
    for (const button of buttons) {
      const box = await button.boundingBox()
      const bounds = await dialog.boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(bounds.x)
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width)
    }
    await page.screenshot({
      path: `/tmp/donetick-reminder-${viewport.name.replaceAll(' ', '-')}.png`,
      fullPage: true,
    })

    await preset.click()
    const dateTrigger = dialog
      .locator('button:has([data-testid="CalendarMonthIcon"])')
      .first()
    const clear = dateTrigger.locator('..').getByRole('button').last()
    await expect(clear).toBeVisible()
    await expect(clear).toHaveAccessibleName('清除截止時間')
    // The label expands from icon-only on mobile. Measure the settled layout
    // so separate bounding-box reads cannot land on different animation frames.
    await dateTrigger.evaluate(async element => {
      await Promise.all(
        element
          .getAnimations({ subtree: true })
          .map(animation => animation.finished),
      )
    })
    const dateBox = await dateTrigger.boundingBox()
    const clearBox = await clear.boundingBox()
    const repeatBox = await dialog
      .getByRole('button', { name: '重複', exact: true })
      .boundingBox()
    expect(clearBox.y).toBeGreaterThanOrEqual(dateBox.y)
    expect(clearBox.y + clearBox.height).toBeLessThanOrEqual(
      dateBox.y + dateBox.height,
    )
    expect(clearBox.x + clearBox.width).toBeLessThanOrEqual(
      dateBox.x + dateBox.width,
    )
    expect(repeatBox.x - clearBox.x - clearBox.width).toBeGreaterThanOrEqual(8)
    const labelBox = await dateTrigger
      .locator('.MuiTypography-root')
      .boundingBox()
    expect(clearBox.x - labelBox.x - labelBox.width).toBeGreaterThanOrEqual(4)
    await page.screenshot({
      path: `/tmp/donetick-selected-due-${viewport.name.replaceAll(' ', '-')}.png`,
      fullPage: true,
    })
    if (viewport.name === 'desktop') {
      await dateTrigger.focus()
      await page.keyboard.press('Tab')
      await expect(clear).toBeFocused()
      await page.keyboard.press('Enter')
    } else {
      await clear.click()
    }
    await expect(
      dialog.getByRole('button', { name: '截止時間', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(1)
  })
}

test('Taiwan task labels preserve Donetiaui and localize grouping and evening time', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-12-08T12:00:00+08:00') })
  await page.addInitScript(() => {
    localStorage.setItem('timeFormat', JSON.stringify('h:mm A'))
  })
  await page.route('**/api/v1/chores/', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        res: [
          {
            ...chore,
            name: '今晚的任務',
            nextDueDate: '2026-12-08T21:00:00+08:00',
          },
          { ...chore, id: 102, name: '未排程的任務', nextDueDate: null },
        ],
      }),
    })
  })
  await page.goto('/home')
  await expect(page.getByText('今晚 09:00', { exact: true })).toBeVisible()
  await page.goto('/chores')
  await expect(page.getByPlaceholder('搜尋 Donetiaui')).toBeVisible()
  await expect(
    page.getByText('隨時皆可', { exact: false }).first(),
  ).toBeVisible()
  await expect(page.getByText('Anytime', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Today', { exact: true })).toHaveCount(0)
  await expect(page.getByText('No Due Date', { exact: true })).toHaveCount(0)
  await expect(
    page.getByText('今晚 09:00', { exact: true }).first(),
  ).toBeVisible()
})

test('Taiwan points, future dates and chart tooltip use translated labels', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-12-08T12:00:00+08:00') })
  await page.route('**/api/v1/chores/', route =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        res: [
          { ...chore, points: 1, nextDueDate: '2026-12-13T12:00:00+08:00' },
        ],
      }),
    }),
  )
  await page.route('**/api/v1/chores/history**', route =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        res: [
          {
            id: 1,
            completedBy: 1,
            points: 2,
            performedAt: '2026-12-07T12:00:00+08:00',
          },
        ],
      }),
    }),
  )
  await page.goto('/home')
  await expect(page.getByText(/1 點/).first()).toBeVisible()
  await expect(page.getByText('5 天後', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(/1pts/)).toHaveCount(0)
  await page.goto('/points')
  const chart = page.locator('.recharts-wrapper')
  await expect(chart).toBeVisible()
  const bar = chart.locator('.recharts-bar-rectangle path').first()
  await bar.hover()
  await expect(page.locator('.recharts-tooltip-wrapper')).toContainText('點數')
  await expect(page.locator('.recharts-tooltip-wrapper')).not.toContainText(
    'points',
  )
})

test('Taiwan empty states and Donetiaui Bridge preserve traditional Chinese and branding', async ({
  page,
}) => {
  for (const [url, title] of [
    ['/points?tab=rewards', '尚無獎勵'],
    ['/points?tab=requests', '尚無兌換申請'],
    ['/labels', '尚無標籤'],
    ['/things', '尚無物品'],
  ]) {
    await page.goto(url)
    await expect(page.getByText(title, { exact: true })).toBeVisible()
  }
  await page.goto('/settings')
  await expect(
    page.getByText('Donetiaui Bridge', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/頓尼克|多尼提克|多尼蒂克/)).toHaveCount(0)
})

test('Taiwan built-in templates translate selection, schedules and import preview', async ({
  page,
}) => {
  await page.goto('/templates?q=廚房')
  await page
    .getByRole('button', { name: '預覽 每週居家整理', exact: true })
    .click()
  const dialog = page.getByRole('dialog').last()
  await expect(
    dialog.getByText('每月深度清潔區域', { exact: false }),
  ).toBeVisible()
  await expect(dialog.getByText('信件與文件', { exact: false })).toBeVisible()
  await expect(dialog.getByText('睡前整理廚房', { exact: true })).toBeVisible()
  await expect(
    dialog.getByText('每 1 天', { exact: true }).first(),
  ).toBeVisible()
  await expect(
    dialog.getByText(/every monday|Weekly home reset|Reset the kitchen/),
  ).toHaveCount(0)
  await dialog.getByRole('button', { name: '個人化', exact: true }).click()
  await expect(dialog.locator('input[value="住家"]')).toBeVisible()
  await expect(
    dialog.getByText('哪個住家', { exact: false }).first(),
  ).toBeVisible()
  await dialog.getByRole('button', { name: /調整日程/ }).click()
  const weekday = dialog.getByRole('combobox', {
    name: '洗衣日：清洗、晾乾、摺好、收納',
    exact: true,
  })
  await expect(weekday).toContainText('週一')
  await weekday.click()
  await page.getByRole('option', { name: '週二', exact: true }).click()
  await expect(weekday).toContainText('週二')
  await dialog.getByRole('button', { name: '審核任務', exact: true }).click()
  await expect(
    dialog.getByText('睡前整理廚房 — 住家', { exact: true }),
  ).toBeVisible()
  await expect(
    dialog.getByText(/Every|every monday|Weekly home reset/),
  ).toHaveCount(0)
  await expect(
    dialog.getByRole('button', { name: '新增 7 個任務', exact: true }),
  ).toBeVisible()
})

test('task editor uses Taiwan copy for sections, summaries and action menus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route(
    url => url.pathname.replace(/\/$/, '') === '/api/v1/chores/101',
    route =>
      route.fulfill({
        json: {
          res: {
            ...chore,
            frequencyType: 'days_of_the_week',
            frequencyMetadata: {
              days: ['monday'],
              time: '2026-12-08T21:00:00+08:00',
              weekPattern: 'every_week',
            },
            points: 1,
            subTasks: [
              { id: 1, name: '步驟一' },
              { id: 2, name: '步驟二' },
              { id: 3, name: '步驟三' },
            ],
            completionWindow: 1,
          },
        },
      }),
  )
  await page.goto('/chores/101/edit')
  await expect(
    page.getByRole('heading', { name: '編輯任務', exact: true }),
  ).toBeVisible()
  await expect(page.getByText('下次截止日期', { exact: true })).toBeVisible()
  await expect(page.getByText('開始日期', { exact: true })).toBeVisible()
  await expect(
    page.getByText('說明、備註與相關附件', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('3 個子任務', { exact: true })).toBeVisible()
  await expect(page.getByText('已啟用提醒', { exact: true })).toBeVisible()
  await expect(page.getByText('群組成員皆可見', { exact: true })).toBeVisible()
  await expect(
    page.getByText('截止前 1 小時可完成', { exact: true }),
  ).toBeVisible()
  await expect(
    page.getByText('完成任務的成員可獲得點數；需要審核時，通過後才發放。', {
      exact: true,
    }),
  ).toBeVisible()
  await page.getByRole('button', { name: '更多儲存選項', exact: true }).click()
  await expect(
    page.getByRole('menuitem', { name: '儲存', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('menuitem', { name: '儲存並新增另一個任務', exact: true }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await page
    .getByRole('textbox', { name: '任務名稱…', exact: true })
    .fill('已變更的任務')
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await expect(
    page.getByText('捨棄尚未儲存的變更？', { exact: true }),
  ).toBeVisible()
  await expect(
    page.getByText('您的變更尚未儲存。', { exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: '捨棄變更', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: '繼續編輯', exact: true }),
  ).toBeVisible()
})

for (const width of [320, 390, 489]) {
  test(`task editor repeat buttons stay on one line at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.route(
      url => url.pathname.replace(/\/$/, '') === '/api/v1/chores/101',
      route =>
        route.fulfill({
          json: {
            res: {
              ...chore,
              frequencyType: 'days_of_the_week',
              frequencyMetadata: {
                days: ['monday'],
                time: '2026-12-08T21:00:00+08:00',
                weekPattern: 'every_week',
              },
            },
          },
        }),
    )
    await page.goto('/chores/101/edit')
    const group = page.getByRole('radiogroup', { name: '重複日期：' })
    await expect(group).toBeVisible()
    for (const label of ['間隔', '每週', '每月']) {
      const radio = group.getByRole('radio', { name: label, exact: true })
      await expect(radio).toBeVisible()
      const box = await radio.locator('..').boundingBox()
      expect(box.height).toBeLessThan(44)
    }
    expect(await group.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    await page.screenshot({
      path: `/tmp/donetick-task-editor-${width}.png`,
      fullPage: true,
    })
  })
}

for (const width of [390, 1280]) {
  test(`new task action labels are localized at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/chores/create')
    await expect(
      page.getByRole('heading', { name: '新增任務', exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: '新增', exact: true }),
    ).toBeVisible()
    await page
      .getByRole('button', { name: '更多儲存選項', exact: true })
      .click()
    await expect(
      page.getByRole('menuitem', { name: '新增', exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('menuitem', { name: '新增並建立另一個任務', exact: true }),
    ).toBeVisible()
  })
}
