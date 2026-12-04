# Native Capability Matrix

Status legend:
- **VERIFIED** = teramati/terverifikasi pada instalasi aktual (OBSERVED/RUNTIME_VERIFIED)
- **SOURCE** = tersedia di source code/config schema, belum dieksekusi pada runtime
- **PLUGIN** = membutuhkan plugin (belum terpasang atau belum diverifikasi aktif)
- **LIMITED** = tersedia tetapi dengan batasan terdokumentasi
- **NONE** = tidak tersedia native

Baseline: Hermes v0.23.5, commit a428f5344f777ccafe389c79d5b09384abef1437, Desktop 2026.7946.591.0.

## 1. Runtime & Interface

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Desktop app GUI chat | VERIFIED | WindowsApps package | package 2026.7946.591.0 terpasang | Antarmuka utama Owner |
| Web dashboard | VERIFIED | `hermes dashboard` port 9119 | CLI help + docs | Tabs: Config, API Keys, Skills, MCP, Models, Chat; profile switcher |
| CLI | VERIFIED | `hermes` | `hermes --version` v0.23.5 | 44+ subcommand |
| TUI | SOURCE | `--tui` flag | CLI help | Tidak dieksekusi |
| Profile list | 7 profiles: default + aspri, supervisor, frontend, backend, tester, reviewer | VERIFIED (`hermes profile list`) |
| Profile config.yaml per-profile | VERIFIED (6 profiles, model/provider set via `hermes -p <name> config set`) |
| Profile SOUL.md per-role | VERIFIED (6 profiles, refined N03) |
| Profile description per-role | VERIFIED (profile.yaml, `hermes profile describe`) |
| Kanban config per-profile | VERIFIED (auto_decompose=false, auto_subscribe_on_create=false on 6 profiles) |
| Delegation config per-profile | VERIFIED (max_children=1, max_iterations=30, reasoning=medium on 6 profiles) |

## 2. Profiles & Identity

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| profile CLI (create/delete/rename/describe/export/import) | VERIFIED | `hermes profile` | CLI help | Full lifecycle |
| Profile-scoped HERMES_HOME + dispatcher spawn | SOURCE | config_defaults.py:1827-1829 | comment + docs | Dispatcher inject `hermes -p <assignee>` |
| Per-profile config.yaml | SOURCE | `~/.hermes/profiles/<name>/config.yaml` | docs | Profiles dir belum ada (audit) |
| Per-profile SOUL.md | SOURCE | profile home | docs + skill reference | Setiap profile bawa own files |
| Per-profile skills/ | SOURCE | profile home/skills/ | docs | 86 skill global saat ini |
| Per-profile memories/ | SOURCE | profile home/memories/ | docs | MEMORY.md/USER.md global ada |
| Bot Mode (named bots) | SOURCE | docs | tidak diverifikasi | Profiles sebagai named bots dengan chat/role/model/skills/avatar |
| Profile distributions (export/import) | VERIFIED CLI | `hermes profile export/import` | CLI help | Share setup antar mesin — cloud ready |

## 3. SOUL.md & Instructions

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Global SOUL.md | VERIFIED | `C:\Users\ASUS\AppData\Local\hermes\SOUL.md` | file exists 667 bytes | Identitas agent |
| Per-profile SOUL.md | SOURCE | profile home | docs | Role instructions per profile |
| AGENTS.md (project rules) | VERIFIED | project repo `D:\dany-hermes-ai-house\AGENTS.md` | file exists | Instruksi permanen coding agent |
| Context file scanning (prompt injection) | SOURCE | security layer 6 | docs | Pattern scanner sebelum system prompt |

## 4. Skills

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Skills loader (SKILL.md) | VERIFIED | `hermes home/skills/` | 86 SKILL.md files | Format YAML frontmatter + markdown |
| Skills install CLI | SOURCE | `hermes skills install` | docs | Tidak dieksekusi |
| Superpowers bundle | VERIFIED | plugins/superpowers v7.0.2 | install-metadata | TIDAK pinned (B-02); pre_llm_call hook |
| RTK rewrite | VERIFIED | plugins/rtk-rewrite 1.0.1 pinned | install-metadata | pre_tool_call; fails open; rtk binary aktif? UNKNOWN |
| advanced-delegation:model-routing | DOCUMENTED / SOURCE | plugin official 1.2.0 | manifest, registrasi | N01: enabled dengan backend default; bukan runtime proof |
| Skill organisasi | CONFIGURED | profiles/*/skills/ai-house | periksa SKILL.md N05 | project-management + cost-intelligence: ASPRI/Supervisor; escalation-handoff: semua enam role; quality-gate: ASPRI/Supervisor/Tester/Reviewer |
| Project Room native | SOURCE / LIMITED | session.create, session.resume; POST /api/sessions | laporan N05 | API row bukan tab Desktop. Asosiasi workspace via cwd; otomasi oleh chat ASPRI UNKNOWN |

## 5. Memory

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Global MEMORY.md / USER.md | VERIFIED | hermes home/memories/ | files exist | Persistent across sessions |
| Per-profile memory | SOURCE | profile home/memories/ | docs | |
| memory_query_rewrite auxiliary | SOURCE | config_defaults.py auxiliary.memory_query_rewrite | | Aux LLM untuk query rewrite |
| session_search | SOURCE | state.db + FTS5 | docs | Tidak menggunakan aux LLM lagi (#27590) |

## 6. Kanban

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Board CRUD + task lifecycle | VERIFIED | `hermes kanban` 44 subcommand | CLI help | triage→todo→ready→running→blocked→review→done→archived |
| Dependency DAG | SOURCE | task_links + `_parents_satisfied` | kanban_db.py:2640-2690 | Parent check sebelum complete/review |
| Claim/lease/heartbeat/stale reclaim | SOURCE | tasks columns + defaults | schema | claim_lock + claim_expires + worker_pid + last_heartbeat_at; stale 14400s |
| Per-task model/provider override | VERIFIED CLI | `hermes kanban set-model` | CLI help | tasks.model_override + provider_override + reasoning_effort |
| Completion contract | SOURCE | tasks.completion_contract | schema | H3: complete_task accepts ready+review; perlu disiplin alur |
| Review workflow | VERIFIED CLI | request-review/request-changes/reopen-review | CLI help | H3: request_review dapat reassign same card |
| Review dispatch (auto-spawn reviewer) | SOURCE | kanban.review_dispatch=true (default) | config_defaults.py:1843 | Auto-claim review + spawn sdlc-review skill |
| Auto-decompose triage | SOURCE | kanban.auto_decompose=true (default) | config_defaults.py:1885 | RISIKO TOKEN; set false di pilot |
| Goal mode | SOURCE | tasks.goal_mode + goal_max_turns + goal_judge aux | schema | Auxiliary judge per turn |
| Swarm | VERIFIED CLI | `hermes kanban swarm` | CLI help | Parallel workers → verifier → synthesizer |
| Notify subscriptions | SOURCE | kanban_notify_subs + auto_subscribe_on_create=true | schema + defaults | last_event_id dedupe |
| Workflow templates | SOURCE | tasks.workflow_template_id + current_step_key | schema | |
| Dispatch in gateway / daemon | SOURCE | dispatch_in_gateway=true (default) | config_defaults.py:1840 | ~300µs per idle tick |
| max_in_progress | LIMITED | kanban.max_in_progress=None (default) | config_defaults.py:1869 | None di Windows = NO CAP; set eksplisit di pilot |
| /review command | SOURCE | docs | delegation docs | Spawns independent full-privilege reviewer subagent |

## 7. Delegation & Subagents

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| delegate_task (default backend) | VERIFIED | tool contract | tool description | Children inherit parent model unless pinned |
| delegation.model / delegation.provider | SOURCE | config.yaml top-level | docs + tool | Route subagents ke model/provider berbeda |
| delegation.max_concurrent_children | SOURCE | config.yaml | docs | Concurrency cap; set konservatif |
| delegation.fallback_providers | SOURCE | config.yaml | docs | Per-delegation fallback chain |
| Model routes (model_map) | PLUGIN ENABLED / NOT CONFIGURED | `delegation.backend: model_map` | N06: backend=default pada lima profile; model_map tidak digunakan | | Official plugin enabled; backend not set to model_map; runtime UNKNOWN (B-13) |
| Profile routes (profile_routes) | CONFIGURED (ASPRI) | `delegation.backend: profile_routes` | N06: ASPRI default=supervisor; runtime NOT RUN | Schema cocok source; lima profile lain=defaultgured |
| `/delegation` slash command | PLUGIN ENABLED | advanced-delegation | plugins list | Available; not executed |
| `hermes delegation config` | VERIFIED | `hermes delegation config --show` | CLI output | "Delegation mode: Default" |
| Desktop Commander | NONE (excluded) | — | Owner decision | Bukan dependency project |

## 8. Models & Providers

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| 38 provider adapters | VERIFIED | plugins/model-providers/ | filesystem | custom, openai-codex, zai, anthropic, google, openrouter, deepseek, dll. |
| model.default (7 profiles) | OFFLINE_VERIFIED (no runtime check) | `hermes [-p <profile>] config get model --json` | CLI readback + manual GUI Owner | `9routers`: `default=hermes-eco` (DC: `hermes-smart`), `aspri=hermes-smart`, `supervisor=hermes-smart`, `frontend/backend/tester=hermes-eco`, `reviewer=hermes-independent-reviewer` |
| active primary provider (`9routers`) | OFFLINE_VERIFIED | `model.provider=9routers` pada 7 profile | CLI readback (`config get model --json`) | `config get provider` tidak diset top-level; konektivitas runtime NOT RUN |
| Historical baseline (N01) | HISTORICAL | snapshot N01 (`gpt-6.2-sol` / `openai-codex` + `tamsroute`) | N01 audit | Digantikan pada primary config oleh `9routers`; tetap dicatat sebagai referensi historis |
| Fallback providers | CONFIGURED + OFFLINE_VERIFIED (static) | `hermes [-p <role>] fallback list` & `fallback check` | N07 org profiles; `RUNTIME_VERIFIED: NOT RUN` | `aspri`: `[openai-codex/gpt-6-sol]`; `supervisor`: `[9routers/hermes-max, openai-codex/gpt-6-sol]`; `frontend`/`backend`: `[9routers/hermes-smart, openai-codex/gpt-6-sol]`; `tester`: `[9routers/hermes-smart]`; `reviewer`: `[]` (`FALLBACK_BLOCKED`); `default` tidak diubah |
| Advanced Delegation plugin | VERIFIED ENABLED | plugins.enabled list | N06: ASPRI backend=profile_routes (supervisor route); lainnya=default; runtime NOT RUN (B-13) |
| Auxiliary models per fungsi | VERIFIED | config.yaml auxiliary.* | All glm-5.3-flash/tamsroute; reasoning_effort=high |
| MoA (Mixture of Agents) | DISABLED (org profiles) | `moa.enabled: false` per-profile | N06: keenam profile organisasi MoA off; default profile masih enabled |
| model_cost_guard | LIMITED | hermes_cli/model_cost_guard.py | source | Warning only; bukan hard cap (H1) |
| `hermes model` (interactive picker) | VERIFIED CLI | `hermes model` | CLI help | --refresh; OAuth flows |
| Per-task model override (Kanban) | VERIFIED CLI | `hermes kanban set-model` | CLI help | Eskalasi tanpa profile penggandaan |

## 9. Security

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Dangerous command approval (smart/manual/off) | SOURCE/PARTIAL | config approvals.mode | docs | Mode tidak eksplisit di config (B-01); default smart assumed |
| cron_mode/single_query_mode/unattended_mode | SOURCE | config approvals.* | docs | Default deny |
| File write safety (denylist + optional sandbox) | SOURCE | security layer 3 | docs | |
| MCP credential filtering | SOURCE | security layer 5 | docs | Env var isolation untuk MCP subprocess |
| Context file scanning | SOURCE | security layer 6 | docs | Prompt injection detection |
| Cross-session isolation | SOURCE | security layer 7 | docs | Sessions tidak saling akses |
| Input sanitization (workdir validation) | SOURCE | security layer 8 | docs | Shell injection prevention |
| Tool loop guardrails | VERIFIED | config tool_loop_guardrails | config scan | warnings on; hard_stop interactive off; non-interactive on |
| pre_tool_call hook (plugin, fail-closed) | VERIFIED installed | rtk-rewrite plugin | plugins.json | Dapat block/modify; fails open jika rtk binary missing |
| pre_llm_call hook | VERIFIED installed | superpowers plugin | plugins.json | Bootstrap skill discipline |
| Observer hooks (pre/post_api_request, pre/post_auxiliary_call) | VERIFIED source | turn_api_request.py:62-112, auxiliary_hooks.py | source | Observer-only, fail-open (C1) |
| Execution middleware (short-circuit) | RUNTIME_VERIFIED | middleware.py:136-160, turn_api_call.py:139 | reviewer probe | DENY=0 send; exception=1 send (fail-open); coverage tidak universal |
| Egress iron-proxy | VERIFIED CLI | `hermes egress` | CLI help | Credential injection untuk sandbox; not configured |
| Native proxy | VERIFIED source | proxy/server.py:1-5 | docstring | Forwarder-only; bodies never mediated |
| Sandbox isolation (WSL2/Docker) | NONE | host | P01 audit | Deferred; supervised-only sampai tersedia |

## 10. Cost & Budget

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| Hard budget enforcement | NONE | — | independent review H1 | Tidak ada native; manual oversight + owner approval + provider limits |
| Usage tracking (session_model_usage) | SOURCE | state.db table | restore-verification | 31 rows; read-only query untuk N08 |
| Usage dashboard (provider) | UNKNOWN | provider portal | — | N08: verifikasi via provider dashboard |
| model_cost_guard (warning) | LIMITED | model_cost_guard.py | source | Warning only |

## 11. Backup & Ops

| Fitur | Status | Lokasi/Config | Bukti | Catatan |
|---|---|---|---|---|
| `hermes backup` command | VERIFIED source | subcommands/backup.py:16-35, backup.py:493 | source | Full + quick; scope dapat mencakup credential (H4) |
| SQLite online backup (method) | VERIFIED | P02 backup | backup-manifest.json | Konsisten per DB; PRIVATE |
| Config auto-backup | VERIFIED | backups/config/ | filesystem | 9 snapshot; terbaru 20261201-072940 |
| `hermes profile export` | VERIFIED CLI | `hermes profile export` | CLI help | Per-profile archive |
| Cron jobs | VERIFIED CLI | `hermes cron` | CLI help + cron/ dir | executions.db; per-job model override |

## Ringkasan status per kategori (baseline historis sebelum N05, bukan hitungan runtime)

| Kategori | VERIFIED | SOURCE | PLUGIN | LIMITED | NONE/UNKNOWN |
|---|---|---|---|---|---|
| Interface | 3 | 1 | 0 | 0 | 1 |
| Profiles | 2 | 6 | 0 | 0 | 1 |
| SOUL/Skills/Memory | 5 | 5 | 0 | 0 | 1 |
| Kanban | 4 | 10 | 0 | 1 | 0 |
| Delegation | 1 | 3 | 4 | 0 | 1 (excluded) |
| Models/Providers | 4 | 6 | 0 | 2 | 0 |
| Security | 3 | 8 | 0 | 0 | 1 (sandbox) |
| Cost | 0 | 1 | 0 | 1 | 2 |
| Backup/Ops | 4 | 0 | 0 | 0 | 0 |
