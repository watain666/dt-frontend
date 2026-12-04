import assert from 'node:assert/strict'
import test from 'node:test'

import { getNudgeErrorKey } from '../src/utils/NudgeErrors.js'

test('self-nudge rejection is shown as the actual reason instead of a generic failure', () => {
  assert.equal(
    getNudgeErrorKey('Cannot nudge yourself or no valid targets found'),
    'nudgeErrors.self',
  )
})
test('missing assignees and unavailable tasks have actionable messages', () => {
  assert.equal(
    getNudgeErrorKey('Chore has no assignees'),
    'nudgeErrors.noAssignees',
  )
  assert.equal(
    getNudgeErrorKey('Chore has no current assignee'),
    'nudgeErrors.noCurrentAssignee',
  )
  assert.equal(getNudgeErrorKey('Chore not found'), 'nudgeErrors.notFound')
})
test('unknown or malformed error details fall back without exposing server internals', () => {
  for (const error of [
    undefined,
    null,
    'unrecognized backend error',
    'constructor',
    '__proto__',
    {},
  ])
    assert.equal(getNudgeErrorKey(error), 'failedToSendNudge')
})
