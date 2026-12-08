import { expect, test } from '@playwright/test'

const profile = {
  id: 2,
  circleId: 1,
  displayName: '群組成員',
  role: 'manager',
  userType: 0,
  expiration: '2099-01-01T00:00:00Z',
}
const oldTask = {
  id: 5,
  circleId: 2,
  name: '原個人群組的任務',
  createdBy: 2,
  assignedTo: 2,
  assignees: [{ userId: 2 }],
  isActive: true,
  isPrivate: false,
  status: 0,
  priority: 1,
  frequencyType: 'once',
  syncVersion: 2,
  nextDueDate: '2026-12-01T12:00:00Z',
}
const newTask = { ...oldTask, id: 6, circleId: 1, name: '目前群組的任務' }

for (const cachedCircle of [1, 2]) {
  test(`circle change repairs the offline list and outbox with cached profile circle ${cachedCircle}`, async ({
    page,
  }) => {
    const writes = []
    const cursors = []
    await page.addInitScript(() => {
      localStorage.setItem('token', 'circle-fixture-token')
      localStorage.setItem('token_expiry', '2099-01-01T00:00:00Z')
      localStorage.setItem('language', JSON.stringify('zh-TW'))
      localStorage.setItem('i18nextLng', 'zh-TW')
      localStorage.setItem('offline_feature_enabled', 'true')
    })
    await page.route('**/__cache-seed', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body>Offline cache fixture</body></html>',
      }),
    )
    await page.route('**/api/v1/**', route => {
      const url = new URL(route.request().url())
      const endpoint = url.pathname.replace('/api/v1', '').replace(/\/$/, '')
      let body = { res: [] }
      if (endpoint === '/users/profile') body = { res: profile }
      if (endpoint === '/resource') body = { api_version: 'circle-fixture' }
      if (endpoint === '/circles') body = { res: { id: 1, name: '目前群組' } }
      if (endpoint === '/circles/members')
        body = { res: [{ ...profile, userId: 2 }] }
      if (endpoint === '/chores') body = { res: [newTask] }
      if (endpoint === '/sync/changes') {
        const since = Number(url.searchParams.get('since'))
        cursors.push(since)
        body = {
          changes: { chores: since < 2 ? [newTask] : [] },
          cursor: Math.max(since, 2),
          hasMore: false,
        }
      }
      if (route.request().method() !== 'GET') writes.push(endpoint)
      return route.fulfill({ json: body })
    })
    await page.route('https://**', route =>
      route.request().url().includes('/api/v1/')
        ? route.fallback()
        : route.abort(),
    )
    await page.goto('/__cache-seed')
    await page.evaluate(
      async ({ cachedCircle, oldTask, profile }) => {
        const db = await new Promise((resolve, reject) => {
          const request = indexedDB.open('donetick_offline', 2)
          request.onupgradeneeded = () => {
            const db = request.result
            db.createObjectStore('cached_chores', { keyPath: 'id' })
            const commands = db.createObjectStore('command_queue', {
              keyPath: 'id',
              autoIncrement: true,
            })
            commands.createIndex('entity_id', 'entityId')
            commands.createIndex('created_at', 'createdAt')
            commands.createIndex('status', 'status')
            db.createObjectStore('sync_meta', { keyPath: 'key' })
            const history = db.createObjectStore('cached_history', {
              keyPath: 'id',
            })
            history.createIndex('chore_id', 'choreId')
            history.createIndex('performed_at', 'performedAt')
            history.createIndex('pending', 'pending')
          }
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => reject(request.error)
        })
        const tx = db.transaction(
          ['cached_chores', 'sync_meta', 'command_queue'],
          'readwrite',
        )
        tx.objectStore('cached_chores').put({ id: 5, data: oldTask })
        tx.objectStore('sync_meta').put({
          key: 'user_profile',
          value: JSON.stringify({ ...profile, circleId: cachedCircle }),
        })
        tx.objectStore('sync_meta').put({ key: 'sync_cursor', value: '99' })
        tx.objectStore('command_queue').put({
          id: 1,
          entityId: '5',
          commandType: 'complete_chore',
          status: 'pending',
          payload: JSON.stringify({ id: 5 }),
          createdAt: 1,
        })
        await new Promise((resolve, reject) => {
          tx.oncomplete = resolve
          tx.onerror = () => reject(tx.error)
        })
        db.close()
      },
      { profile, oldTask, cachedCircle },
    )

    await page.goto('/home')
    await expect(page.getByText(newTask.name).first()).toBeVisible()
    await expect(page.getByText(oldTask.name, { exact: true })).toHaveCount(0)
    expect(cursors).toContain(-1)
    expect(writes).not.toContain('/chores/5/do')
    await page.reload()
    await expect(page.getByText(newTask.name).first()).toBeVisible()
    await expect(page.getByText(oldTask.name, { exact: true })).toHaveCount(0)
    expect(writes).not.toContain('/chores/5/do')
    const retained = await page.evaluate(async () => {
      const db = await new Promise(resolve => {
        const r = indexedDB.open('donetick_offline', 2)
        r.onsuccess = () => resolve(r.result)
      })
      const tx = db.transaction(['cached_chores', 'command_queue'])
      const read = request =>
        new Promise(resolve => {
          request.onsuccess = () => resolve(request.result)
        })
      const [oldTask, commands] = await Promise.all([
        read(tx.objectStore('cached_chores').get(5)),
        read(tx.objectStore('command_queue').getAll()),
      ])
      db.close()
      return { taskId: oldTask?.id, commandCount: commands.length }
    })
    expect(retained).toEqual({ taskId: 5, commandCount: 1 })
  })
}
