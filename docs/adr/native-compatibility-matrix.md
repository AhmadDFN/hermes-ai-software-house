# Native Integration Compatibility Matrix (P03)

Status: OBSERVED (source inspection) / RUNTIME_VERIFIED / PARTIAL / NOT RUN / BLOCKED

| # | Komponen | Kontrak Native | Status | Bukti |
|---|---|---|---|---|
| 1 | Profiles & runtime isolation | `hermes profile` full lifecycle; dispatcher injects profile-scoped HERMES_HOME | OBSERVED | CLI help; profiles.py ada |
| 2 | Kanban database | SQLite 8 tables; claim/lease/idempotency | OBSERVED | kanban.db schema |
| 3 | Task dependency | task_links DAG; `link/unlink` CLI | OBSERVED | schema + CLI |
| 4 | Worker dispatch | `hermes -p <profile> chat -q` per task; dispatch_in_gateway default true | OBSERVED | config_defaults.py:1838 |
| 5 | Per-task model override | tasks.model_override/provider_override; `kanban set-model` | OBSERVED | schema + CLI |
| 6 | Review workflow | request-review/request-changes/reopen-review; review_dispatch=true | OBSERVED | CLI + config |
| 7 | Lifecycle hooks | kanban_task_claimed/completed/blocked (plugin) | OBSERVED (docs) | docs + plugin contract |
| 8 | Claim & lease | claim_lock + claim_expires + heartbeat + stale reclaim 14400s | OBSERVED | schema + defaults |
| 9 | Plugin contracts | pre_tool_call (block/fail-closed), pre/post_api_request (observer), middleware (transform) | OBSERVED | plugins.py, turn_api_request.py |
| 10 | LLM request middleware | apply_llm_request_middleware — transform-only, tanpa block | OBSERVED | middleware.py:88 |
| 11 | Tool execution middleware | apply_tool_request_middleware — transform args pre-execution | OBSERVED | middleware.py:102 |
| 12 | Provider adapters | 38 adapters incl. custom/openai-codex/zai/anthropic/google | OBSERVED | plugins/model-providers |
| 13 | Fallback configuration | `hermes fallback` CLI; chain TIDAK dikonfigurasi di config | OBSERVED | config scan |
| 14 | Credential pools | rotation strategies; auth.json + file lock | OBSERVED (docs) | docs + config absen |
| 15 | Codex OAuth adapter | auth_codex.py ada; openai-codex plugin ada | OBSERVED | file exists |
| 16 | Auxiliary model calls | pre/post_auxiliary_call observer-only fail-open; funnel auxiliary_client | OBSERVED | auxiliary_hooks.py |
| 17 | Native proxy | forwarder-only; bodies never mediated/logged/rewritten | OBSERVED | proxy/server.py docstring |
| 18 | Egress proxy | iron-proxy credential injection (CLI ada) | OBSERVED | CLI help |
| 19 | Budget enforcement pre-request native | TIDAK ADA | OBSERVED | model_cost_guard warning-only; hooks fail-open |
| 20 | Runtime dispatch test (hermes kanban create pada live db) | — | **NOT RUN** | Berisiko mengubah instalasi aktif |
| 21 | OAuth entitlement check | — | **BLOCKED** | Butuh approval A2/A3 |
| 22 | Fallback `--live` check | — | **BLOCKED** | API request berbayar |
