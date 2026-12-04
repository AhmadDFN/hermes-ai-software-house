import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('./plugin.js', import.meta.url), 'utf8')
let generation = 0
async function load(sdk) {
  // Mock the host and React imports. Each URL evaluates a fresh renderer module.
  globalThis.__roomMock = sdk
  const code = source
    .replace("import { host } from '@hermes/plugin-sdk'", 'const host = globalThis.__roomMock')
    .replace("import { useEffect, useState } from 'react'",
      'const useEffect = fn => host.useEffect(fn), useState = value => host.useState(value)')
    .replace("import { jsx, jsxs } from 'react/jsx-runtime'",
      'const jsx = (type, props) => ({ type, props }), jsxs = jsx')
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}#${++generation}`)
}

const projects = [['p_b2ce307f', 'PPDBM-SYN'], ['p_eaceb962', 'MOODLE-SYN']].map(([id, name]) => ({
  id, name, archived: false, primary_path: `D:/dany-hermes-ai-house/pilot/fixtures/${name}`
}))
const office = 'local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da'

async function fixture() {
  const local = { mode: 'local', connectionId: 'local', profile: 'aspri', targetProfile: 'aspri' }
  const f = { routes: [local], rows: structuredClone(projects), sessions: [], calls: [], creates: 0, leases: 0,
    notices: [], choices: [], pickers: 0, released: [], fileCalls: [], grants: projects.map(p => ({ id: p.id, path: p.primary_path })) }
  function seed(p) {
    const id = 'local-' + (f.sessions.length + 1).toString(16).padStart(64, '0')
    const title = p.name + ' — Alfina'
    const room = { id, session_id: id, resolved_id: id, title, live: true, info: {
      profile_name: 'aspri', title, archived: false, source: 'gui', project: structuredClone(p), cwd: p.primary_path,
      enabled_toolsets: ['clarify'], tools: { clarify: ['clarify'] }, launch_request: { toolsets: ['clarify', 'no_mcp'] }
    } }
    f.sessions.push(room)
    return room
  }
  const files = {
    folders: async () => {
      f.fileCalls.push('folders')
      return structuredClone(f.grants)
    },
    stat: async (id, path) => {
      f.fileCalls.push('stat')
      assert.equal(path, '')
      await f.beforeStat?.(id)
      assert.ok(f.grants.some(g => g.id === id))
      return f.stat ?? { ok: true, exists: true, isDirectory: true }
    },
    requestFolder: async () => {
      f.fileCalls.push('picker')
      f.pickers++
      await f.beforePicker?.()
      const result = f.choices.shift()
      assert.ok(result, 'unexpected picker')
      if (result.ok && result.folder && !f.grants.some(g => g.id === result.folder.id)) {
        f.grants.push(result.folder)
      }
      return result
    },
    release: async id => {
      f.fileCalls.push('release')
      f.released.push(id)
      f.grants = f.grants.filter(grant => grant.id !== id)
      return true
    }
  }
  const sdk = {
    profileRoutes: async () => f.routes,
    retainProfile: async route => {
      assert.equal(route, local)
      f.leases++
      return () => { f.leases-- }
    },
    notifyError: msg => f.notices.push(msg),
    requestProfile: async (route, method, params) => {
      assert.equal(route, local)
      assert.equal(f.leases, 1)
      f.calls.push([method, params])
      await f.before?.(method)
      if (method === 'projects.list') return { projects: f.rows }
      if (method === 'session.list') {
        const rows = f.sessions.map(({ id, session_id, resolved_id, title }) => ({ id, session_id, resolved_id, title }))
        if ('title' in params) return { scope: 'stored', sessions: rows.filter(r => r.title === params.title).slice(0, 1) }
        if (params.scope === 'live') return { scope: 'live', sessions: rows.filter((_, i) => f.sessions[i].live) }
        assert.equal(params.scope, 'stored')
        const matches = rows.filter((r, i) => !f.sessions[i].live && r.title.includes(params.query))
        const offset = Number(params.cursor ?? 0)
        return { scope: 'stored', sessions: matches.slice(offset, offset + 1),
          next_cursor: offset + 1 < matches.length ? String(offset + 1) : null }
      }
      if (method === 'session.create') {
        const p = projects.find(p => p.primary_path === params.cwd)
        assert.deepEqual(params, { cwd: p.primary_path, cwd_explicit: true, title: p.name + ' — Alfina',
          request_id: 'ai-house-project-room-' + p.id, source: 'gui', toolsets: ['clarify', 'no_mcp'] })
        const room = seed(p) // Always allocate, even for an existing title.
        f.creates++
        return { session_id: room.id, stored_session_id: room.id }
      }
      if (method === 'session.info') {
        assert.notEqual(params.session_id, office)
        return f.sessions.find(r => r.id === params.session_id).info
      }
      assert.fail('Unexpected RPC ' + method)
    }
  }
  const mod = await load(sdk)
  return Object.assign(f, { sdk, files, seed, mod, app: mod.createAutomator(sdk, files) })
}
const calls = (f, method) => f.calls.filter(([name]) => name === method).length

test('creates two distinct rooms with minimum launch policy', async () => {
  const f = await fixture()
  await f.app.reconcile()
  assert.equal(f.creates, 2)
  assert.equal(new Set(f.sessions.map(r => r.id)).size, 2)
  assert.equal(calls(f, 'session.info'), 2)
  assert.equal(f.leases, 0)
})
test('reuses persisted rooms after a fresh load', async () => {
  const f = await fixture()
  for (const p of projects) f.seed(p).live = false
  await (await load(f.sdk)).createAutomator(f.sdk, f.files).reconcile()
  assert.equal(f.creates, 0)
  assert.equal(calls(f, 'session.info'), 2)
})
test('repeated reconciliation', async () => {
  const f = await fixture()
  await f.app.reconcile()
  await f.app.reconcile()
  assert.equal(f.creates, 2)
  assert.equal(calls(f, 'session.info'), 4)
})
test('concurrent first reconcile on empty store', async () => {
  const f = await fixture()
  await Promise.all([f.app.reconcile(), f.app.reconcile()])
  assert.equal(f.creates, 2)
})
test('concurrent factories across module reload', async () => {
  const f = await fixture()
  const other = (await load(f.sdk)).createAutomator(f.sdk, f.files)
  await Promise.all([f.app.reconcile(), other.reconcile()])
  assert.equal(f.creates, 2)
  assert.equal(calls(f, 'session.info'), 4)
})
test('duplicate title across stored pages despite single exact lookup', async () => {
  const f = await fixture()
  f.seed(projects[0]).live = false
  f.seed(projects[0]).live = false
  await assert.rejects(f.app.reconcile(), /ambigu/)
  assert.equal(f.creates, 0)
  assert.equal(calls(f, 'session.info'), 0)
})
for (const [label, mutate] of [
  ['conflicting native ID', r => { r.resolved_id = office }],
  ['invalid native ID', r => { r.session_id = 'ephemeral' }],
  ['wrong profile', r => { r.info.profile_name = 'frontend' }],
  ['wrong project', r => { r.info.project.id = projects[1].id }],
  ['wrong session cwd', r => { r.info.cwd += '/sub' }],
  ['extra effective tool', r => { r.info.tools.clarify.push('terminal') }],
  ['extra effective toolset', r => { r.info.enabled_toolsets.push('terminal') }],
  ['missing no_mcp pin', r => { r.info.launch_request.toolsets.pop() }]
]) test(label, async () => {
  const f = await fixture()
  mutate(f.seed(projects[0]))
  await assert.rejects(f.app.reconcile())
  assert.equal(f.creates, 0)
})
for (const [label, edit] of [
  ['unknown project', p => { p.id = 'unknown' }], ['archived project', p => { p.archived = true }]
]) test(label, async () => {
  const f = await fixture()
  f.rows.length = 1
  edit(f.rows[0])
  await f.app.reconcile()
  assert.equal(f.calls.length, 1)
})
for (const [label, edit] of [
  ['remote route', f => { f.routes[0].mode = 'remote' }],
  ['conflicting target on same route key', f => { f.routes.push({ ...f.routes[0], targetProfile: 'other' }) }],
  ['ambiguous route', f => { f.routes.push({ ...f.routes[0] }) }]
]) test(label, async () => {
  const f = await fixture()
  edit(f)
  await assert.rejects(f.app.reconcile(), /Route/)
  assert.equal(f.calls.length, 0)
})
for (const [label, edit] of [
  ['workspace mismatch', f => { f.rows[0].primary_path += '/..' }],
  ['missing grant', f => { f.grants = [] }],
  ['changed grant realpath', f => { f.stat = { ok: false, error: 'folder-changed' } }]
]) test(label, async () => {
  const f = await fixture()
  edit(f)
  await assert.rejects(f.app.reconcile())
  assert.equal(f.creates, 0)
})
test('native error releases lease and allows subsequent reconcile', async () => {
  const f = await fixture()
  f.before = method => { if (method === 'session.list') throw Error('synthetic') }
  await assert.rejects(f.app.reconcile(), /synthetic/)
  assert.equal(f.creates, 0)
  assert.equal(f.leases, 0)
  delete f.before
  await f.app.reconcile()
  assert.equal(f.creates, 2)
})
test('unexpected tools after creation stop this pass and reject reuse', async () => {
  const f = await fixture()
  f.before = method => {
    if (method === 'session.info') f.sessions[0].info.tools = { terminal: ['terminal'] }
  }
  await assert.rejects(f.app.reconcile(), /Katalog/)
  await assert.rejects(f.app.reconcile(), /Katalog/)
  assert.equal(f.creates, 1)
  assert.equal(f.leases, 0)
})
test('disable during pending create, drain before reload', async () => {
  const f = await fixture()
  let started, unblock
  const entered = new Promise(resolve => { started = resolve })
  const gate = new Promise(resolve => { unblock = resolve })
  f.before = method => { if (method === 'session.create') { started(); return gate } }
  const run = f.app.reconcile()
  await entered
  f.app.dispose()
  await f.app.reconcile()
  const count = f.calls.length
  unblock()
  await run
  assert.equal(f.calls.length, count)
  assert.equal(f.leases, 0)
  await (await load(f.sdk)).createAutomator(f.sdk, f.files).reconcile()
  assert.equal(f.creates, 2)
})
test('register triggers initial and event reconciliation and respects disposal', async () => {
  const f = await fixture()
  const events = new Map()
  let dispose
  assert.equal(f.mod.default.defaultEnabled, false)
  f.mod.default.register({ files: f.files, registerSettingsPage() {}, onDispose: fn => { dispose = fn }, onEvent: (k, fn) => events.set(k, fn) })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(f.creates, 2)
  for (const key of ['gateway.ready', 'projects.changed']) await events.get(key)()
  assert.equal(calls(f, 'session.info'), 6)
  dispose()
  const count = f.calls.length
  await events.get('projects.changed')()
  assert.equal(f.calls.length, count)
  assert.deepEqual(f.notices, [])
})
test('preserves Main Office including protected ID under a room title', async () => {
  const f = await fixture()
  const r = f.seed(projects[0])
  Object.assign(r, { id: office, session_id: office, resolved_id: office })
  const before = structuredClone(r)
  await assert.rejects(f.app.reconcile())
  assert.deepEqual(r, before)
  assert.equal(f.creates, 0)
  assert.equal(calls(f, 'session.info'), 0)
})

function mountSettings(f) {
  const events = new Map()
  let page, dispose
  f.mod.default.register({
    files: f.files,
    onDispose: fn => { dispose = fn },
    onEvent: (key, fn) => events.set(key, fn),
    registerSettingsPage: settings => { page = settings }
  })
  assert.equal(page.title, 'AI House Project Room')
  const element = page.render()
  const state = []
  let slot, mounted = false
  function render() {
    slot = 0
    f.sdk.useState = initial => {
      const i = slot++
      if (i === state.length) state.push(initial)
      return [state[i], value => { state[i] = value }]
    }
    f.sdk.useEffect = effect => { if (!mounted) effect() }
    const tree = element.type(element.props)
    mounted = true
    return tree.props.children
  }
  render()
  return { events, dispose, render, button: () => render().find(node => node.type === 'button').props }
}

function pickFixture(f, name) {
  const project = projects.find(p => p.name === name)
  const folder = { id: project.id, path: project.primary_path }
  f.choices.push({ ok: true, folder })
}

const settle = () => new Promise(resolve => setImmediate(resolve))

test('fresh install blocks reconcile with no grants', async () => {
  const f = await fixture()
  f.grants = []
  await assert.rejects(f.app.reconcile(), /Grant fixture belum tersedia/)
  assert.equal(f.creates, 0)
  assert.equal(f.pickers, 0)
})

test('missing second grant blocks all creates', async () => {
  const f = await fixture()
  f.grants.pop()
  await assert.rejects(f.app.reconcile(), /Grant fixture belum tersedia/)
  assert.equal(f.creates, 0)
})

test('Settings action opens the picker and shows both fixture statuses', async () => {
  const f = await fixture()
  f.grants = []
  const settings = mountSettings(f)
  await settle()
  const rows = () => settings.render().find(node => node.type === 'ul').props.children.map(node => node.props.children)
  assert.ok(rows().every((row, i) => row === projects[i].primary_path + ' — Belum diberikan'))
  assert.equal(settings.button().children, 'Authorize Project Folders')
  assert.equal(f.pickers, 0)
  pickFixture(f, 'MOODLE-SYN')
  pickFixture(f, 'PPDBM-SYN')
  const authorize = settings.button().onClick()
  assert.equal(settings.button().disabled, true)
  await authorize
  assert.ok(rows().every(row => row.endsWith(' — Valid')))
  assert.equal(settings.button().disabled, false)
  assert.equal(f.creates, 2)
  assert.equal(f.pickers, 2)
})

test('onboarding revalidates project scope after the picker', async () => {
  const f = await fixture()
  f.grants.pop()
  pickFixture(f, 'MOODLE-SYN')
  f.beforePicker = () => { f.rows[1].primary_path += '/other' }
  await assert.rejects(f.app.onboard(), /Identitas proyek/)
  assert.equal(f.creates, 0)
})

test('duplicate project ID is rejected before archived filtering', async () => {
  const f = await fixture()
  f.rows.unshift({ ...f.rows[0], archived: true })
  await assert.rejects(f.app.reconcile(), /ID proyek duplikat/)
  await assert.rejects(f.app.onboard(), /ID proyek duplikat/)
  assert.equal(f.pickers, 0)
  assert.equal(f.creates, 0)
})

for (const existing of [false, true]) test(existing ? 'preserves an existing wrong-folder grant' : 'releases a new wrong-folder grant', async () => {
  const f = await fixture()
  const folder = { id: 'wrong', path: 'D:/synthetic-unrelated' }
  f.grants = existing ? [folder] : []
  f.choices.push({ ok: true, folder })
  await assert.rejects(f.app.onboard(), /Pilih root fixture/)
  assert.equal(f.creates, 0)
  assert.deepEqual(f.released, existing ? [] : ['wrong'])
  assert.deepEqual(f.grants, existing ? [folder] : [])
})

test('grant snapshot is renewed before each picker', async () => {
  const f = await fixture()
  f.grants = []
  const folder = { id: 'existing-before-second', path: 'D:/synthetic-unrelated' }
  pickFixture(f, 'PPDBM-SYN')
  f.choices.push({ ok: true, folder })
  f.beforeStat = id => {
    if (id === projects[0].id && !f.grants.includes(folder)) f.grants.push(folder)
  }
  await assert.rejects(f.app.onboard(), /Pilih root fixture/)
  assert.deepEqual(f.released, [])
  assert.equal(f.creates, 0)
})

test('picker preserves a grant added while validating another root', async () => {
  const f = await fixture()
  f.grants.pop()
  const folder = { id: 'granted-during-stat', path: 'D:/synthetic-unrelated' }
  f.beforeStat = () => {
    if (!f.grants.includes(folder)) f.grants.push(folder)
  }
  f.choices.push({ ok: true, folder })
  await assert.rejects(f.app.onboard(), /Pilih root fixture/)
  assert.deepEqual(f.released, [])
  assert.equal(f.creates, 0)
})

for (const result of [{ ok: true, folder: null }, { ok: false, error: 'protected', message: 'refused' }]) {
  test(`partial authorization followed by ${result.ok ? 'cancellation' : 'refusal'} creates no room`, async () => {
    const f = await fixture()
    f.grants = []
    pickFixture(f, 'PPDBM-SYN')
    f.choices.push(result)
    const settings = mountSettings(f)
    await settle()
    await settings.button().onClick()
    assert.equal(settings.render().find(node => node.props.role === 'status').props.children,
      'Pemilihan folder dibatalkan atau ditolak')
    assert.equal(f.creates, 0)
    assert.deepEqual(f.released, [])
    assert.equal(f.grants.length, 1)
  })
}

test('concurrent and repeated authorization creates each room once', async () => {
  const f = await fixture()
  f.grants = []
  for (const { name } of projects) pickFixture(f, name)
  const settings = mountSettings(f)
  await settle()
  const { onClick } = settings.button()
  await Promise.all([onClick(), onClick()])
  await settings.button().onClick()
  assert.equal(f.pickers, 2)
  assert.equal(f.grants.length, 2)
  assert.equal(f.creates, 2)
})

test('events and fresh factories cannot reconcile ahead of onboarding', async () => {
  const f = await fixture()
  f.grants.pop()
  pickFixture(f, 'MOODLE-SYN')
  let resume
  f.beforePicker = () => new Promise(resolve => { resume = resolve })
  const settings = mountSettings(f)
  await settle()
  const auth = settings.button().onClick()
  await settle()
  const other = (await load(f.sdk)).createAutomator(f.sdk, f.files)
  const callsBefore = f.calls.length
  const queued = other.reconcile()
  await settings.events.get('projects.changed')()
  await settle()
  assert.equal(f.calls.length, callsBefore)
  assert.equal(f.creates, 0)
  resume()
  await Promise.all([auth, queued])
  assert.equal(f.creates, 2)
})

test('disposal during picker prevents further SDK calls and room creation', async () => {
  const f = await fixture()
  f.grants = []
  pickFixture(f, 'PPDBM-SYN')
  let resume
  f.beforePicker = () => new Promise(resolve => { resume = resolve })
  const settings = mountSettings(f)
  await settle()
  const authorize = settings.button().onClick
  const auth = authorize()
  await settle()
  assert.equal(f.pickers, 1)
  settings.dispose()
  const counts = [f.calls.length, f.fileCalls.length]
  resume()
  await auth
  await authorize()
  await settings.events.get('gateway.ready')()
  assert.deepEqual([f.calls.length, f.fileCalls.length], counts)
  assert.equal(f.creates, 0)
})

test('automatic register, ready and project events never open picker', async () => {
  const f = await fixture()
  f.grants = []
  const settings = mountSettings(f)
  await settle()
  for (const fn of settings.events.values()) await fn()
  assert.equal(f.pickers, 0)
  assert.equal(f.creates, 0)
})
