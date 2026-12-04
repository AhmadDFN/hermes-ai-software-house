import { host } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'

const PROFILE = 'aspri'
const OFFICE = 'local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da'
const PROJECTS = [['p_b2ce307f', 'PPDBM-SYN'], ['p_eaceb962', 'MOODLE-SYN']]
const QUEUE = Symbol.for('ai-house-project-room.reconcile')
const DISPOSED = Symbol('disposed')

function requireValue(ok, reason) {
  if (!ok) throw new Error(reason)
}

function samePath(value, expected) {
  return typeof value === 'string' && value.replaceAll('\\', '/').toLowerCase() === expected.toLowerCase()
}

function roomId(row) {
  const id = row?.session_id
  requireValue(typeof id === 'string' && /^local-[0-9a-f]{64}$/.test(id) && id !== OFFICE &&
    row.id === id && (row.resolved_id === undefined || row.resolved_id === id), 'Identitas sesi ambigu')
  return id
}

async function lookup(rpc, title) {
  const ids = new Set()
  function collect(page, scope) {
    requireValue(page?.scope === scope && Array.isArray(page.sessions), 'Daftar sesi tidak lengkap')
    for (const row of page.sessions) {
      requireValue(typeof row?.title === 'string', 'Baris sesi tidak valid')
      if (row.title === title) ids.add(roomId(row))
    }
  }
  const live = await rpc('session.list', { scope: 'live', include_hidden: true, limit: 200 })
  collect(live, 'live')
  requireValue(live.sessions.length < 200, 'Daftar sesi hidup mencapai batas')
  const seen = new Set()
  let cursor
  do {
    const page = await rpc('session.list', { scope: 'stored', query: title, include_hidden: true,
      ...(cursor ? { cursor } : {}) })
    collect(page, 'stored')
    cursor = page.next_cursor
    requireValue(cursor === null || (typeof cursor === 'string' && cursor && !seen.has(cursor)), 'Cursor sesi tidak valid')
    seen.add(cursor)
  } while (cursor)
  const exact = await rpc('session.list', { title })
  requireValue(exact?.scope === 'stored' && Array.isArray(exact.sessions) &&
    exact.sessions.length === ids.size && ids.size <= 1, 'Hasil pencarian sesi ambigu')
  if (!ids.size) return null
  const row = exact.sessions[0]
  const id = roomId(row)
  requireValue(row.title === title && ids.has(id), 'Identitas lookup berbeda')
  return id
}

function verify(info, project, title, workspace) {
  const requested = info?.launch_request?.toolsets
  requireValue(info?.profile_name === PROFILE && info.source === 'gui' && info.archived === false &&
    info.title === title && info.project?.id === project && samePath(info.cwd, workspace) &&
    samePath(info.project.primary_path, workspace), 'Identitas Project Room tidak sesuai')
  requireValue(Array.isArray(requested) && requested.length === 2 &&
    requested.includes('clarify') && requested.includes('no_mcp') &&
    Array.isArray(info.enabled_toolsets) && info.enabled_toolsets.length === 1 &&
    info.enabled_toolsets[0] === 'clarify' && Object.keys(info.tools ?? {}).length === 1 &&
    Array.isArray(info.tools?.clarify) && info.tools.clarify.length === 1 &&
    info.tools.clarify[0] === 'clarify', 'Katalog tool sesi tidak sesuai')
}

function workspaceFor(name) {
  return `D:/dany-hermes-ai-house/pilot/fixtures/${name}`
}

function activeFixtures(projects) {
  requireValue(Array.isArray(projects), 'Daftar proyek tidak valid')
  const fixtures = []
  for (const [id, name] of PROJECTS) {
    const rows = projects.filter(row => row?.id === id)
    requireValue(rows.length <= 1, 'ID proyek duplikat')
    const [row] = rows
    if (!row || row.archived === true) continue
    const workspace = workspaceFor(name)
    requireValue(row.archived === false && row.name === name && samePath(row.primary_path, workspace),
      'Identitas proyek tidak sesuai')
    fixtures.push({ project: id, workspace, title: `${name} — Alfina` })
  }
  return fixtures
}

function grantFor(grants, workspace) {
  const matches = grants.filter(grant => samePath(grant.path, workspace))
  requireValue(matches.length <= 1, 'Grant fixture tidak unik')
  const [grant] = matches
  requireValue(!grant || (typeof grant.id === 'string' && grant.id.length > 0), 'ID grant fixture tidak valid')
  return grant
}

export function createAutomator(sdk, files) {
  let disposed = false
  let pending
  let onboarding
  let again = false

  function active() {
    if (disposed) throw DISPOSED
  }

  async function withProfile(operation) {
    active()
    const routes = (await sdk.profileRoutes()).filter(r => r?.connectionId === 'local' && r.profile === PROFILE)
    requireValue(routes.length === 1 && routes[0].mode === 'local' && routes[0].targetProfile === PROFILE,
      'Route lokal aspri tidak unik atau target berbeda')
    active()
    const release = await sdk.retainProfile(routes[0])
    try {
      const rpc = (method, params) => {
        active()
        return sdk.requestProfile(routes[0], method, params)
      }
      const { projects } = await rpc('projects.list', {})
      return await operation(activeFixtures(projects), rpc)
    } finally {
      release()
    }
  }

  async function listGrants() {
    active()
    return files.folders()
  }

  async function validGrant(grant) {
    active()
    const stat = await files.stat(grant.id, '')
    active()
    return stat?.ok === true && stat.exists === true && stat.isDirectory === true
  }

  async function pass() {
    await withProfile(async (fixtures, rpc) => {
      if (!fixtures.length) return
      const grants = await listGrants()
      for (const { workspace } of fixtures) {
        const grant = grantFor(grants, workspace)
        requireValue(grant, 'Grant fixture belum tersedia')
        requireValue(await validGrant(grant), 'Realpath fixture belum terverifikasi')
      }
      for (const { project, workspace, title } of fixtures) {
        let id = await lookup(rpc, title)
        if (!id) {
          const created = await rpc('session.create', { source: 'gui', title, cwd: workspace,
            cwd_explicit: true, toolsets: ['clarify', 'no_mcp'], request_id: `ai-house-project-room-${project}` })
          id = roomId({ id: created?.stored_session_id, session_id: created?.session_id })
          requireValue(await lookup(rpc, title) === id, 'Sesi baru tidak terdaftar secara unik')
        }
        verify(await rpc('session.info', { session_id: id }), project, title, workspace)
      }
    })
  }

  function enqueue(operation) {
    // One renderer-wide queue covers reconciliation, onboarding and reload.
    const previous = globalThis[QUEUE] ?? Promise.resolve()
    const result = previous.then(operation).catch(error => {
      if (error !== DISPOSED && !disposed) throw error
    })
    globalThis[QUEUE] = result.catch(() => {})
    return result
  }

  function reconcile() {
    if (disposed || onboarding) return Promise.resolve()
    if (pending) {
      again = true
      return pending
    }
    pending = enqueue(async () => {
      do {
        again = false
        if (disposed || onboarding) return
        await pass()
      } while (again)
    }).finally(() => { pending = undefined })
    return pending
  }

  function onboard() {
    if (disposed) return Promise.resolve()
    if (onboarding) return onboarding
    onboarding = enqueue(async () => {
      const fixtures = await withProfile(fixtures => fixtures)
      const missing = new Set(fixtures.map(({ workspace }) => workspace))
      const existingIds = new Set()
      while (missing.size) {
        const grants = await listGrants()
        for (const grant of grants) existingIds.add(grant.id)
        for (const workspace of missing) {
          const grant = grantFor(grants, workspace)
          if (!grant) continue
          requireValue(await validGrant(grant), 'Realpath fixture belum terverifikasi')
          missing.delete(workspace)
        }
        if (!missing.size) break

        // Refresh after stat, which may have yielded to an external grant change.
        for (const grant of await listGrants()) existingIds.add(grant.id)
        active()
        const result = await files.requestFolder()
        active()
        const folder = result?.folder
        requireValue(result?.ok === true && folder, 'Pemilihan folder dibatalkan atau ditolak')
        requireValue(typeof folder.id === 'string' && folder.id.length > 0, 'ID grant fixture tidak valid')
        const workspace = [...missing].find(path => samePath(folder.path, path))
        if (!workspace || !await validGrant(folder)) {
          if (!existingIds.has(folder.id)) {
            active()
            requireValue(await files.release(folder.id), 'Grant baru tidak sesuai dan gagal dilepas')
          }
          throw new Error('Pilih root fixture aktif yang masih memerlukan grant')
        }
        missing.delete(workspace)
      }
      // Re-read the project scope and preflight all grants before creating rooms.
      await pass()
    }).finally(() => { onboarding = undefined })
    return onboarding
  }

  async function grantStatuses() {
    const grants = await listGrants()
    const statuses = []
    for (const [, name] of PROJECTS) {
      const grant = grantFor(grants, workspaceFor(name))
      statuses.push(grant ? (await validGrant(grant) ? 'Valid' : 'Tidak valid') : 'Belum diberikan')
    }
    return statuses
  }

  return { reconcile, onboard, grantStatuses, dispose() { disposed = true } }
}

export default {
  id: 'ai-house-project-room',
  name: 'AI House Project Room',
  defaultEnabled: false,
  register(ctx) {
    const automator = createAutomator(host, ctx.files)
    let disposed = false
    const run = () => automator.reconcile().catch(() => {
      if (!disposed) host.notifyError('Rekonsiliasi Project Room dihentikan. Periksa route, grant fixture, identitas sesi, dan katalog tool.')
    })

    function Settings() {
      const [statuses, setStatuses] = useState([])
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState('')
      useEffect(() => {
        let mounted = true
        if (disposed) return
        automator.grantStatuses().then(status => {
          if (mounted && !disposed) setStatuses(status)
        }).catch(() => {
          if (mounted && !disposed) setMessage('Status grant tidak dapat diperiksa.')
        })
        return () => { mounted = false }
      }, [])

      async function authorize() {
        if (busy || disposed) return
        setBusy(true)
        setMessage('')
        try {
          await automator.onboard()
        } catch (error) {
          if (!disposed) setMessage(error.message || 'Otorisasi folder gagal.')
        } finally {
          if (!disposed) {
            try {
              const statuses = await automator.grantStatuses()
              if (!disposed) setStatuses(statuses)
            } catch {
              if (!disposed) setStatuses([])
            }
            if (!disposed) setBusy(false)
          }
        }
      }

      return jsxs('section', { children: [
        jsx('p', { children: 'Pilih root fixture aktif yang belum diberi grant.' }),
        jsx('ul', { children: PROJECTS.map(([, name], index) => jsx('li', {
          children: `${workspaceFor(name)} — ${statuses[index] ?? 'Status belum tersedia'}`
        }, name)) }),
        jsx('button', { type: 'button', disabled: busy || disposed, onClick: authorize,
          children: 'Authorize Project Folders' }),
        jsx('p', { role: 'status', children: message })
      ] })
    }

    ctx.onDispose(() => { disposed = true; automator.dispose() })
    ctx.registerSettingsPage({ id: 'project-room', title: 'AI House Project Room',
      render: () => jsx(Settings, {}) })
    ctx.onEvent('gateway.ready', run)
    ctx.onEvent('projects.changed', run)
    run()
  }
}
