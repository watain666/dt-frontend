import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

import { transformSync } from '@swc/core'

const task = { id: 1, circleId: 1, name: 'Online task' }
const storageError = async () => {
  throw new Error('Storage unavailable')
}

function setup({
  changedScope = false,
  networkError = false,
  profilePersistenceFailed = false,
  serverValidated = true,
} = {}) {
  let requests = 0
  let scopeReads = 0
  const { code } = transformSync(
    readFileSync(
      new URL('../src/queries/ChoreQueries.jsx', import.meta.url),
      'utf8',
    ),
    {
      jsc: { parser: { syntax: 'ecmascript', jsx: true }, target: 'es2022' },
      module: { type: 'commonjs' },
    },
  )
  const modules = {
    '@tanstack/react-query': { useQuery: options => options },
    react: { useCallback: callback => callback },
    '../analytics': {},
    '../hooks/NetworkManager': { networkManager: { isOnline: true } },
    '../hooks/usePendingCommands': { usePendingCommandsMap: () => ({}) },
    '../utils/BoardOrdering': {},
    '../utils/CommandQueue': {},
    '../utils/Fetcher': {
      GetChoresNew: async () => {
        requests += 1
        if (networkError) throw new Error('Server unavailable')
        return { res: [task] }
      },
    },
    '../utils/ImageCache': {},
    '../utils/OfflineDB': {
      offlineDB: {
        getScope: storageError,
        getSyncCursor: profilePersistenceFailed ? async () => 99 : storageError,
        getChores: profilePersistenceFailed
          ? async () => [{ id: 999, circleId: 2 }]
          : storageError,
      },
    },
    '../utils/OfflineFeatureToggle': { isOfflineFeatureEnabled: () => true },
    '../utils/PendingChores': { mergePendingCreates: storageError },
    '../utils/SyncEngine': {
      syncEngine: {
        sync: storageError,
        cacheChores: storageError,
        canUseOfflineCache: () => !profilePersistenceFailed,
        getReadScope: async () => ({
          key: changedScope && scopeReads++ > 0 ? '1:2' : '1:1',
          serverValidated,
        }),
      },
    },
  }
  const exports = {}
  vm.runInNewContext(code, {
    exports,
    console: { error() {}, warn() {} },
    require: name => {
      assert.ok(name in modules, `Unexpected import: ${name}`)
      return modules[name]
    },
  })
  return { query: exports.useChores(), requests: () => requests }
}

test('successful online tasks remain readable when scope storage, pending queue and cache writes all fail', async () => {
  const { query, requests } = setup()
  assert.deepEqual((await query.queryFn()).res, [task])
  assert.equal(requests(), 1)
})

test('a pending-command read error cannot discard successful online data under a healthy scope', async () => {
  const { query } = setup({ serverValidated: false })
  assert.deepEqual((await query.queryFn()).res, [task])
})

test('a failed profile write cannot serve an old circle snapshot even when its cursor and cache remain readable', async () => {
  const { query, requests } = setup({ profilePersistenceFailed: true })
  assert.deepEqual((await query.queryFn()).res, [task])
  assert.equal(requests(), 1)
})

test('an unavailable server and database still produce an error instead of an invented empty list', async () => {
  const { query, requests } = setup({ networkError: true })
  await assert.rejects(query.queryFn())
  assert.equal(requests(), 1)
})

test('an online response from the previous circle is rejected even when no database is available', async () => {
  const { query, requests } = setup({ changedScope: true })
  await assert.rejects(query.queryFn())
  assert.equal(requests(), 1)
})
