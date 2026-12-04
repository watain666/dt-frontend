import assert from 'node:assert/strict'
import test from 'node:test'

import {
  getQuickReminderPresets,
  getQuickReminderSettings,
} from '../src/utils/QuickReminder.js'

test('a dated task sends an enabled reminder in the backend payload', () => {
  const metadata = { templates: [{ value: 0, unit: 'm' }] }
  assert.deepEqual(
    getQuickReminderSettings('2026-12-04T19:00:00+08:00', metadata),
    {
      notification: true,
      notificationMetadata: metadata,
    },
  )
})

test('clearing the time or removing reminders disables delivery', () => {
  assert.equal(
    getQuickReminderSettings(null, { templates: [{ value: 0, unit: 'm' }] })
      .notification,
    false,
  )
  assert.deepEqual(
    getQuickReminderSettings('2026-12-04T19:00:00+08:00', { templates: [] }),
    {
      notification: false,
      notificationMetadata: {},
    },
  )
})

test('relative presets cross midnight and evening presets never select the past', () => {
  const now = new Date(2026, 11, 4, 23, 58)
  const presets = getQuickReminderPresets(now)
  assert.equal(presets[0].date.getTime() - now.getTime(), 5 * 60_000)
  assert.equal(presets[0].date.getDate(), 5)
  assert.equal(presets[1].date.getTime() - now.getTime(), 30 * 60_000)
  assert.equal(presets[2].key, 'tomorrowEvening')
  assert.equal(presets[2].date.getDate(), 5)
  assert.equal(presets[2].date.getHours(), 19)
  assert.equal(presets[3].date.getDate(), 5)
  assert.equal(presets[3].date.getHours(), 9)
  assert.ok(presets.every(preset => preset.date > now))
})

test('tonight uses the current local date before 19:00', () => {
  const now = new Date(2026, 11, 4, 11, 4)
  const preset = getQuickReminderPresets(now)[2]
  assert.equal(preset.key, 'tonight')
  assert.equal(preset.date.getDate(), 4)
  assert.equal(preset.date.getHours(), 19)
})
