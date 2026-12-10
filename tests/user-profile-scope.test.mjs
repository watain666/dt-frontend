import assert from 'node:assert/strict'
import test from 'node:test'

import { getUserProfileScope } from '../src/utils/UserProfileScope.js'

test('the backend profile circleID contract resolves the active user and circle', () => {
  const profile = JSON.parse('{"id":2,"circleID":1,"expiration":null}')
  assert.deepEqual(getUserProfileScope(profile), {
    userId: 2,
    circleId: 1,
    key: '2:1',
  })
  assert.equal(profile.circleId, undefined)
})

test('legacy cached circleId remains readable, and canonical circleID wins when both exist', () => {
  assert.equal(getUserProfileScope({ id: 2, circleId: 3 }).key, '2:3')
  assert.equal(
    getUserProfileScope({ id: 2, circleID: 1, circleId: 3 }).key,
    '2:1',
  )
})

test('invalid user or circle identifiers never establish an offline scope', () => {
  for (const profile of [
    null,
    {},
    { id: 2 },
    { id: 0, circleID: 1 },
    { id: 2, circleID: 0 },
    { id: 2, circleID: -1 },
    { id: 2, circleID: 'invalid' },
    { id: 2, circleID: 1.5 },
  ]) {
    assert.equal(getUserProfileScope(profile), null)
  }
})
