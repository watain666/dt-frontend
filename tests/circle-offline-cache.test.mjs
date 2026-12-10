import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

import { transformSync } from '@swc/core'

import * as profileScope from '../src/utils/UserProfileScope.js'

const copy = value => structuredClone(value)
// /users/profile returns circleID; chore payloads below return circleId.
const oldProfile = { id: 2, circleID: 2 }
const newProfile = { id: 2, circleID: 1 }
const oldTask = {
  id: 5,
  circleId: 2,
  createdBy: 2,
  assignedTo: 2,
  isActive: true,
}
const newTask = {
  id: 6,
  circleId: 1,
  createdBy: 2,
  assignedTo: 2,
  isActive: true,
}

function load(file, modules, globals = {}) {
  const { code } = transformSync(
    readFileSync(new URL(file, import.meta.url), 'utf8'),
    {
      jsc: { parser: { syntax: 'ecmascript' }, target: 'es2022' },
      module: { type: 'commonjs' },
    },
  )
  const exports = {}
  vm.runInNewContext(code, {
    exports,
    console,
    Date,
    Error,
    JSON,
    require: name => {
      assert.ok(name in modules, `Unexpected import: ${name}`)
      return modules[name]
    },
    ...globals,
  })
  return exports
}

function setup(profile = oldProfile) {
  const storage = new Map([['token', 'fixture-token']])
  const kv = new Map([['user_profile', copy(profile)]])
  const tasks = new Map([oldTask, newTask].map(task => [task.id, copy(task)]))
  const commands = new Map()
  const history = [
    { id: 10, choreId: 5, circleId: 2 },
    { id: 11, choreId: 6, circleId: 1 },
  ]
  let id = 0
  const backend = {
    getKV: async key => copy(kv.get(key) ?? null),
    saveKV: async (key, value) => kv.set(key, copy(value)),
    getChores: async () => copy([...tasks.values()]),
    getChore: async key => copy(tasks.get(Number(key)) ?? null),
    saveChores: async rows => rows.forEach(row => tasks.set(row.id, copy(row))),
    getCommands: async () => copy([...commands.values()]),
    getCommandsByEntity: async key =>
      copy([...commands.values()].filter(c => c.entityId === key)),
    enqueueCommand: async command => {
      commands.set(++id, { ...copy(command), id })
      return id
    },
    updateCommand: async (id, changes) =>
      commands.set(id, { ...commands.get(id), ...copy(changes) }),
    getSyncCursor: async () => 99,
    setSyncCursor: async cursor => kv.set('sync_cursor', cursor),
    getLastSyncTime: async () => 123,
    setLastSyncTime: async value => kv.set('last_sync_time', value),
    getHistoryByDays: async () => copy(history),
    getHistoryByChore: async choreId =>
      copy(history.filter(h => h.choreId === Number(choreId))),
  }
  const { offlineDB } = load(
    '../src/utils/OfflineDB.js',
    {
      '@capacitor/core': { Capacitor: {} },
      '@capacitor-community/sqlite': {},
      './OfflineFeatureToggle': { isOfflineFeatureEnabled: () => true },
      './UserProfileScope': profileScope,
    },
    { localStorage: { getItem: key => storage.get(key) ?? null } },
  )
  offlineDB.initialized = true
  offlineDB.backend = backend
  return { offlineDB, backend, tasks, commands, kv, storage }
}

test('joining another circle hides the old owned task without deleting its cached data', async () => {
  const { offlineDB, tasks } = setup()
  await offlineDB.saveKV('user_profile', newProfile)
  assert.deepEqual(
    (await offlineDB.getChores()).map(task => task.id),
    [6],
  )
  assert.equal(await offlineDB.getChore(5), null)
  assert.equal(tasks.has(5), true)
  await offlineDB.saveKV('user_profile', oldProfile)
  assert.deepEqual(
    (await offlineDB.getChores()).map(task => task.id),
    [5],
  )
})

test('already-stale mixed caches are filtered even if the saved profile already points at the new circle', async () => {
  const { offlineDB } = setup(newProfile)
  assert.deepEqual(
    (await offlineDB.getChores()).map(task => task.id),
    [6],
  )
})

test('each circle starts its own sync cursor and last-sync state', async () => {
  const { offlineDB } = setup(newProfile)
  assert.equal(await offlineDB.getSyncCursor(), 0)
  assert.equal(await offlineDB.getLastSyncTime(), null)
  await offlineDB.setSyncCursor(2)
  await offlineDB.setLastSyncTime(456)
  await offlineDB.saveKV('user_profile', oldProfile)
  assert.equal(await offlineDB.getSyncCursor(), 0)
  assert.equal(await offlineDB.getLastSyncTime(), null)
  await offlineDB.saveKV('user_profile', newProfile)
  assert.equal(await offlineDB.getSyncCursor(), 2)
  assert.equal(await offlineDB.getLastSyncTime(), 456)
})

test('old-circle queued operations are retained but excluded from replay after joining', async () => {
  const { backend, commands, offlineDB } = setup()
  await backend.enqueueCommand({
    entityId: '5',
    commandType: 'complete_chore',
    status: 'pending',
    payload: JSON.stringify({ id: 5 }),
  })
  await backend.enqueueCommand({
    entityId: '6',
    commandType: 'complete_chore',
    status: 'pending',
    payload: JSON.stringify({ id: 6 }),
  })
  await offlineDB.saveKV('user_profile', newProfile)
  assert.deepEqual(
    Array.from(await offlineDB.getCommands())
      .filter(c => c.status === 'pending')
      .map(c => c.entityId),
    ['6'],
  )
  assert.equal(commands.size, 2)
  await offlineDB.saveKV('user_profile', oldProfile)
  assert.deepEqual(
    Array.from(await offlineDB.getCommands())
      .filter(c => c.status === 'pending')
      .map(c => c.entityId),
    ['5'],
  )
})

test('new offline creates and follow-up payload edits retain their circle without leaking metadata to callers', async () => {
  const { offlineDB } = setup(newProfile)
  const payload = { name: 'Offline task' }
  const id = await offlineDB.enqueueCommand({
    entityId: 'temp_1',
    commandType: 'create_chore',
    status: 'pending',
    payload: JSON.stringify(payload),
  })
  assert.deepEqual(
    JSON.parse((await offlineDB.getCommands())[0].payload),
    payload,
  )
  await offlineDB.updateCommand(id, {
    payload: JSON.stringify({ name: 'Updated task' }),
  })
  await offlineDB.saveKV('user_profile', oldProfile)
  assert.equal(
    (await offlineDB.getCommands()).filter(c => c.status === 'pending').length,
    0,
  )
  await offlineDB.saveKV('user_profile', newProfile)
  assert.deepEqual(JSON.parse((await offlineDB.getCommands())[0].payload), {
    name: 'Updated task',
  })
})

test('project caches, history and pending local creates stay within their circle', async () => {
  const { offlineDB, tasks } = setup(newProfile)
  await offlineDB.saveKV('projects', [{ id: 1 }])
  await offlineDB.saveChores([
    { id: 'temp_1', _pendingCreate: true, isActive: true },
  ])
  assert.equal(tasks.get('temp_1').circleId, 1)
  assert.deepEqual(
    Array.from(await offlineDB.getHistoryByDays(7), entry => entry.id),
    [11],
  )
  await offlineDB.saveKV('user_profile', oldProfile)
  assert.equal(await offlineDB.getKV('projects'), null)
  assert.equal(await offlineDB.getChore('temp_1'), null)
  await offlineDB.saveKV('user_profile', newProfile)
  assert.deepEqual(await offlineDB.getKV('projects'), [{ id: 1 }])
})

function setupSync({ delayedDelta = false, failProfile = false } = {}) {
  const app = setup()
  const requests = []
  const writes = []
  const storage = app.storage
  app.backend.updateCommandStatus = async (id, status, error) => {
    const command = app.commands.get(id)
    app.commands.set(id, { ...command, status, error })
  }
  app.backend.removeCommand = async id => app.commands.delete(id)
  let resolveDelta
  const delayed = new Promise(resolve => {
    resolveDelta = resolve
  })
  const toggle = { isOfflineFeatureEnabled: () => true }
  const { CommandType, commandQueue } = load('../src/utils/CommandQueue.js', {
    './OfflineDB': { offlineDB: app.offlineDB },
    './OfflineFeatureToggle': toggle,
  })
  const { syncEngine } = load(
    '../src/utils/SyncEngine.js',
    {
      '../hooks/NetworkManager': {
        networkManager: {
          isOnline: true,
          deviceOnline: true,
          setServerReachable() {},
        },
      },
      './ApiClient': {
        apiClient: {
          get: async url => {
            requests.push(url)
            if (url === '/users/profile')
              return {
                ok: !failProfile,
                json: async () => ({ res: newProfile }),
              }
            if (delayedDelta) return delayed
            return {
              ok: true,
              json: async () => ({
                changes: { chores: [newTask] },
                cursor: 2,
                hasMore: false,
              }),
            }
          },
        },
      },
      './CommandQueue': { commandQueue, CommandType },
      './Fetcher': {
        MarkChoreComplete: async id => {
          writes.push(id)
          return { ok: true }
        },
      },
      './ImageCache': { syncOfflineImages: async () => {} },
      './OfflineDB': { offlineDB: app.offlineDB },
      './OfflineFeatureToggle': toggle,
      './UserProfileScope': profileScope,
    },
    {
      localStorage: { getItem: key => storage.get(key) ?? null },
      console: { error() {}, warn() {} },
    },
  )
  return { ...app, syncEngine, requests, writes, storage, resolveDelta }
}

test('sync refreshes the circle before replay and starts the new circle from the beginning', async () => {
  const app = setupSync()
  await app.backend.enqueueCommand({
    entityId: '5',
    commandType: 'complete_chore',
    status: 'pending',
    payload: JSON.stringify({ id: 5 }),
  })
  assert.equal(await app.syncEngine.sync(), true)
  assert.equal(app.requests[0], '/users/profile')
  assert.ok(app.requests.includes('/sync/changes?since=-1'))
  assert.deepEqual(app.writes, [])
  assert.deepEqual(
    (await app.offlineDB.getChores()).map(task => task.id),
    [6],
  )
  assert.equal(app.commands.size, 1)
})

test('failed circle validation never replays offline writes', async () => {
  const app = setupSync({ failProfile: true })
  await app.backend.enqueueCommand({
    entityId: '5',
    commandType: 'complete_chore',
    status: 'pending',
    payload: JSON.stringify({ id: 5 }),
  })
  assert.equal(await app.syncEngine.sync(), false)
  assert.deepEqual(app.writes, [])
  assert.deepEqual(app.requests, ['/users/profile'])
  assert.equal(app.commands.size, 1)
})

test('a profile cache write failure does not discard a successful profile response or replay queued writes', async () => {
  const app = setupSync()
  app.backend.saveKV = async () => {
    throw new Error('Storage unavailable')
  }
  await app.backend.enqueueCommand({
    entityId: '5',
    commandType: 'complete_chore',
    status: 'pending',
    payload: JSON.stringify({ id: 5 }),
  })
  assert.deepEqual(await app.syncEngine.refreshProfile(), newProfile)
  assert.equal((await app.offlineDB.getScope()).key, '2:1')
  assert.deepEqual(await app.offlineDB.getKV('user_profile'), newProfile)
  assert.deepEqual(
    (await app.offlineDB.getChores()).map(task => task.id),
    [6],
  )
  assert.equal(await app.syncEngine.sync(), false)
  assert.deepEqual(app.writes, [])
  assert.equal(app.commands.size, 1)
  assert.equal((await app.syncEngine.getReadScope()).key, '2:1')
})

test('an unavailable database cannot prevent online scope validation', async () => {
  const app = setupSync()
  app.offlineDB.getScope = async () => {
    throw new Error('Storage unavailable')
  }
  assert.equal((await app.syncEngine.getReadScope()).key, '2:1')
  assert.equal(await app.syncEngine.sync(), false)
  assert.deepEqual(app.writes, [])
})

test('logout clears the in-memory profile even when clearing the database fails', async () => {
  const app = setup()
  app.offlineDB.setSessionProfile(newProfile)
  app.backend.clearAll = async () => {
    throw new Error('Storage unavailable')
  }
  await assert.rejects(app.offlineDB.clearAll(), /Storage unavailable/)
  assert.equal((await app.offlineDB.getScope()).key, '2:2')
})

test('a validated in-memory profile is not reused after the session token changes', async () => {
  const app = setup()
  app.offlineDB.setSessionProfile(newProfile)
  app.storage.set('token', 'another-session')
  assert.equal((await app.offlineDB.getScope()).key, '2:2')
  assert.deepEqual(await app.offlineDB.getKV('user_profile'), oldProfile)
})

test('a delayed old-circle response cannot write into the new circle or advance its cursor', async () => {
  const app = setupSync({ delayedDelta: true })
  await app.offlineDB.setSyncCursor(4)
  const run = app.syncEngine._deltaSync({ key: '2:2', token: 'fixture-token' })
  while (!app.requests.length) await Promise.resolve()
  await app.offlineDB.saveKV('user_profile', newProfile)
  app.resolveDelta({
    ok: true,
    json: async () => ({
      changes: { chores: [{ ...oldTask, id: 999 }] },
      cursor: 500,
    }),
  })
  await assert.rejects(run, /scope changed/)
  assert.equal(app.tasks.has(999), false)
  assert.equal(await app.offlineDB.getSyncCursor(), 0)
  assert.equal(await app.offlineDB.getSyncCursor('2:2'), 4)
})

test('legacy writes of unknown origin are preserved for review, never automatically assigned to a new circle', async () => {
  const { backend, commands, offlineDB } = setup(newProfile)
  await backend.enqueueCommand({
    entityId: 'temp_old',
    commandType: 'create_chore',
    status: 'pending',
    payload: JSON.stringify({ name: 'Unsynced legacy task' }),
  })
  const visible = await offlineDB.getCommands()
  assert.equal(visible[0].status, 'failed')
  assert.equal(visible[0].error, 'unknown_circle_scope')
  assert.equal(JSON.parse(visible[0].payload).name, 'Unsynced legacy task')
  assert.equal(commands.size, 1)
})
