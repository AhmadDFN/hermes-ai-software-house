# N08-A — Native Advanced Delegation Runtime Validation

**Status: N08-A_PARTIAL.** Native consultation NOT RUN; zero attempts. No configuration changes.

## Targeted preflight

| Check | Result | Evidence / boundary |
|---|---|---|
| Advanced Delegation plugin | PASS | `hermes plugins list --plain --no-bundled`: `advanced-delegation` enabled, catalog official, v1.2.0. |
| aspri → supervisor route | PASS (stored config) | `hermes -p aspri delegation config --show`: Profile routes, one route, default `supervisor`, description `Konsultasi teknis sementara`. This is configuration evidence, not runtime invocation. |
| Delegation tool available to aspri | BLOCKED | `hermes -p aspri config get agent.disabled_toolsets` returns `- delegation`. Effective tool access for a new/eligible aspri session is therefore not authorized by the inspected profile config. No attempt was made to invoke it. |
| Isolated native execution without permanent config change | NOT ESTABLISHED | Since the tool is disabled for aspri and no approved native method to grant it temporarily was verified, stop per gate. Do not override tool restrictions or use direct API/roleplay. |

## Routing and execution settings (read-only)

- aspri primary: `bansostele` via `9routers` (`chat_completions`, `http://127.0.0.1:20128/v1`).
- Supervisor primary: `hermes-smart` via `9routers` (`chat_completions`, `http://localhost:20128/v1`).
- aspri delegation: `max_concurrent_children=1`, `max_spawn_depth=1`, `orchestrator_enabled=false`, `inherit_mcp_toolsets=false`.
- aspri retries/recovery: `agent.api_max_retries=1`, `agent.auto_recovery_cycles=0`.
- Supervisor retry/recovery values read back as `3` and `5`.
- Provider/account routing, effective child model/provider at runtime, and live tool catalog were not exercised; saved settings do not prove those runtime facts.

## Runtime evidence

- Parent session ID: NOT RUN.
- Child/delegation ID: NOT RUN.
- Parent/child runtime profile: NOT RUN.
- Native delegation tool: NOT invoked; blocked by aspri toolset restriction.
- Consultation response/return to Alfina: NOT RUN.
- Duration and input/output tokens: NOT RUN.
- Attempt count: 0.
- Configuration changes: NONE.

## N08-A1 — Targeted native mechanism investigation

**Status: N08-A_PARTIAL.** Read-only investigation only. No configuration changes, session creation, delegation calls, or child inference.

### 1. Native per-session toolset selection

- **Supported:** Native session creation accepts an explicit `toolsets` list; `gateway/session_policy.py:480–485` passes create parameters to `_resolve_toolsets`. This selects a session's tool surface. The field is `toolsets`, not `enabled_toolsets`.
- **Precedence:** `agent.disabled_toolsets` is applied last by `hermes_cli/tools_config.py:640–646`. Thus a session `toolsets: ['delegation']` does not override aspri's profile-level delegation deny. No session-create field to remove that deny was found.

### 2. Advanced Delegation and child toolsets

- Built-in toolset `delegation` contains generic `delegate_task` (`toolsets.py:152`). Advanced Delegation v1.2.0 registers route providers; it does not add a separate delegation toolset (`profiles/aspri/plugins/advanced-delegation/__init__.py`).
- No model-selectable child `toolsets` parameter was found in the delegation call path. `tools/delegate_tool.py:531–532` passes `toolsets=None` for a new child; `tools/delegate_tool_toolsets.py:78–124` then inherits the parent's enabled toolsets and strips child-blocked tools. The child catalog is therefore not narrowly selectable through the requested task.
- The `profile_routes` provider exposes only profiles in its configured list. Current configuration contains only `supervisor`, default `supervisor` (`profiles/aspri/plugins/advanced-delegation/profile_routes.py:87–117`). This constrains the selected profile route in that mode; it is not a separate authorization boundary and does not limit child tools.

### 3. Native procedure and recommendation

Per-session allowlisting exists, but it cannot grant delegation while aspri's profile deny remains. Enabling `delegation` in aspri's profile would be persistent and expose a generic delegation tool; the child inherits the parent's tools by default. Therefore no complete, safe native procedure was established that grants only this session, narrows child tools, and routes to supervisor. No config diff is recommended.

**Recommendation:** preserve the current deny. A future attempt requires an official session-scoped authorization mechanism and explicit child-toolset narrowing, or a separately approved redesign with both effective tool catalogs safely constrained and verified. Do not substitute direct API calls, another profile, or prompt-only restrictions.

## Final evidence and status

- Parent/child session IDs, runtime profiles, delegation result, duration, tokens: NOT RUN.
- Attempts: 0. Configuration changes: NONE.
- Status: **N08-A_PARTIAL**. No N08-B.
