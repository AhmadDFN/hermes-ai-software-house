# N01 — Native Hermes Configuration Audit

- **Tanggal:** 2026-12-01
- **Scope:** Read-only audit konfigurasi Hermes aktual; perbaruan dokumentasi project
- **Baseline:** Hermes v0.23.5, commit a428f5344f777ccafe389c79d5b09384abef1437, Desktop 2026.7946.591.0
- **Sumber:** config.yaml (non-secret), CLI runtime, filesystem, evidence P01

---

## 1. Konfigurasi Aktual (VERIFIED)

### 1.1 Model & Provider

| Setting | Nilai efektif | Status | Sumber |
|---|---|---|---|
| model.default | `gpt-6.2-sol` | VERIFIED | config.yaml + `hermes fallback list` |
| model.provider | `openai-codex` | VERIFIED | config.yaml |
| model.api_mode | `codex_responses` | VERIFIED | config.yaml |
| model.base_url | `https://chatgpt.com/backend-api/codex` | VERIFIED | config.yaml |
| Codex OAuth | ACTIVE (primary model) | VERIFIED | `hermes fallback list` menampilkan "Primary: gpt-6.2-sol (via openai-codex)" |
| custom_providers | tamsroute (`https://api.sitedew.web.id/v1`) | VERIFIED | config.yaml custom_providers |
| tamsroute models | ~50 model asli (glm-5.2, glm-5.3, glm-5.3-flash, glm-5.4, gpt-6-astra, gpt-6-luna, gpt-6.2-sol, deepseek-v4-pro, gemini-3.8-flash, grok-4.7, kimi-k3, qwen-4-max, dll.) | VERIFIED | config.yaml models list |

**CHANGED vs P01:** P01 mencatat default=glm-5.2, provider=custom. Sekarang default=gpt-6.2-sol via Codex OAuth. Owner telah mengonfigurasi ChatGPT Plus sebagai primary model.

### 1.2 Fallback

| Setting | Nilai | Status |
|---|---|---|
| Fallback chain | 1 entry: `glm-5.2` via `custom:tamsroute` | VERIFIED (`hermes fallback list`) |
| credential_pool_strategies | (not present) | VERIFIED |

### 1.3 Delegation

| Setting | Nilai | Status |
|---|---|---|
| delegation.model | `glm-5.3-flash` | VERIFIED |
| delegation.provider | `custom:tamsroute` | VERIFIED |
| delegation.max_concurrent_children | `1` | VERIFIED |
| delegation.max_iterations | `30` | VERIFIED |
| delegation.reasoning_effort | `medium` | VERIFIED |
| delegation.backend | `default` (not set → inherit) | VERIFIED (`hermes delegation config --show`: "Default") |

### 1.4 Advanced Delegation Plugin

| Setting | Nilai | Status |
|---|---|---|
| Plugin enabled | YA (listed in `plugins.enabled`) | VERIFIED |
| Backend mode | `default` (not model_map or profile_routes) | VERIFIED |
| model_map options | (not configured) | VERIFIED |
| profile_routes profiles | (not configured) | VERIFIED |
| `/delegation` command | AVAILABLE (plugin active) | DOCUMENTED |
| `hermes delegation config` | AVAILABLE | VERIFIED (CLI output) |
| Compatibility | v0.23.5 ≥ 0.22.5 (required) | VERIFIED |
| Runtime activation | UNKNOWN — plugin listed enabled tetapi backend=default; belum dieksekusi dengan model_map/profile_routes | UNKNOWN |

### 1.5 Auxiliary Models

| Task | Model | Provider | Status |
|---|---|---|---|
| title_generation | glm-5.3-flash | custom:tamsroute | VERIFIED |
| voice_chat | glm-5.3-flash | custom:tamsroute | VERIFIED |
| triage_specifier | glm-5.3-flash | custom:tamsroute | VERIFIED |
| profile_describer | glm-5.3-flash | custom:tamsroute | VERIFIED |
| curator | glm-5.3-flash | custom:tamsroute | VERIFIED |
| mcp | glm-5.3-flash | custom:tamsroute | VERIFIED |
| reasoning_effort | high (auxiliary) | — | VERIFIED |

### 1.6 MoA (Mixture of Agents)

| Setting | Nilai | Status |
|---|---|---|
| moa.enabled | true | VERIFIED |
| moa.fanout | user_turn | VERIFIED |
| moa.reference_models | gpt-5.5 (openai-codex), deepseek/deepseek-v4-pro (openrouter) | VERIFIED |
| degraded_reference_policy | loud | VERIFIED |

### 1.7 Kanban

| Setting | Nilai | Status |
|---|---|---|
| Boards | 1 board (`default`, empty) | VERIFIED (`hermes kanban boards`) |
| Task count | 0 (semua status) | VERIFIED (`hermes kanban stats`) |
| kanban.review_dispatch | true | VERIFIED |
| kanban.auto_decompose | true (default) | VERIFIED (default, not explicit) |
| kanban.auto_subscribe_on_create | true (default) | VERIFIED (default) |
| kanban.max_in_progress | None (default → NO CAP on Windows) | VERIFIED (default) |
| kanban.dispatch_in_gateway | true (default) | VERIFIED |
| Per-task model override | `hermes kanban set-model` | VERIFIED (CLI) |
| Review workflow | request-review/request-changes/reopen-review | VERIFIED (CLI: `--reviewer`, `--summary`, `--metadata`, `--force`) |

### 1.8 Profiles

| Setting | Nilai | Status |
|---|---|---|
| Profile list | 1 profile: `default` (gpt-6.2-sol) | VERIFIED (`hermes profile list`) |
| Gateway | running (PID 20676, manual) | VERIFIED (`hermes gateway status`) |
| gateway.multiplex_profiles | true | VERIFIED |
| gateway.profile_routes | [] (empty) | VERIFIED |
| Profiles directory | NOT EXISTS | VERIFIED (filesystem) |
| Profile creation via GUI | UNKNOWN | UNKNOWN (dashboard not running) |

### 1.9 SOUL.md & Skills

| Setting | Nilai | Status |
|---|---|---|
| Global SOUL.md | 667 bytes (default Nous Research identity) | VERIFIED |
| Skills top-level dirs | 46 dirs | VERIFIED (filesystem) |
| Skill count (SKILL.md) | 86 files (P01) | VERIFIED (P01) |
| skills.creation_nudge_interval | 15 | VERIFIED |
| Superpowers plugin | v7.0.2, enabled, NOT pinned | VERIFIED (P01 + plugins list) |
| RTK rewrite plugin | v1.0.1, pinned, enabled | VERIFIED (P01 + plugins list) |

### 1.10 Approvals & Security

| Setting | Nilai | Status |
|---|---|---|
| approvals.mode | (not explicit → default: smart assumed) | PARTIAL (B-01) |
| approvals.mcp_reload_confirm | false | VERIFIED |
| approvals.cron_mode | (default: deny assumed) | PARTIAL |
| tool_loop_guardrails.warnings_enabled | true | VERIFIED |
| tool_loop_guardrails.hard_stop_enabled | false | VERIFIED |
| tool_loop_guardrails.non_interactive_hard_stop_enabled | true | VERIFIED |
| terminal.backend | local | VERIFIED |
| terminal.timeout | 180 | VERIFIED |

### 1.11 Memory & Compression

| Setting | Nilai | Status |
|---|---|---|
| memory.memory_enabled | true | VERIFIED |
| memory.user_profile_enabled | true | VERIFIED |
| memory.nudge_interval | 10 | VERIFIED |
| compression.enabled | true | VERIFIED |
| compression.threshold | 0.50 | VERIFIED |
| compression.target_ratio | 0.20 | VERIFIED |
| compression.max_attempts | 3 | VERIFIED |
| compression.codex_app_server_auto | native | VERIFIED |
| streaming.enabled | false | VERIFIED |

### 1.12 MCP Servers

| Server | Status |
|---|---|
| hostinger | VERIFIED (enabled, npx @hostinger/mcp, connect_timeout 120s) |

### 1.13 Dashboard & Gateway

| Fitur | Status |
|---|---|
| Dashboard | NOT RUNNING (`hermes dashboard --status`: no processes) | VERIFIED |
| Gateway | RUNNING (PID 20676, manual, not service) | VERIFIED |
| Gateway multiplex | true | VERIFIED |
| Gateway scale_to_zero | idle_timeout_minutes: 2 | VERIFIED |

---

## 2. Konfigurasi yang Direkomendasikan (untuk N02–N06)

### 2.1 Profiles (N02)

| Profile | Model default | Provider | Tier | Rationale |
|---|---|---|---|---|
| aspri | gpt-6.2-sol | openai-codex | Professional | Main session identity (inherit current default) |
| supervisor | gpt-6.2-sol | openai-codex | Professional | Planning; strong reasoning |
| frontend | glm-5.3-flash | custom:tamsroute | Junior | Routine FE coding; escalate via set-model |
| backend | glm-5.3-flash | custom:tamsroute | Junior | Routine BE coding; escalate via set-model |
| tester | glm-5.3-flash | custom:tamsroute | Junior | Test automation; escalate via set-model |
| reviewer | gpt-6.2-sol | openai-codex | Professional | Independent review; strong reasoning; distinct profile |

**Eskalasi tanpa penggandaan profile:** `kanban set-model <task> --model glm-5.3 --provider custom:tamsroute` untuk Senior; `--model gpt-6-astra` untuk Professional reasoning. Junior/Senior/Professional = tingkat model, bukan profile.

### 2.2 Kanban Config Pilot (per-profile, N06)

| Key | Current | Recommended | Alasan |
|---|---|---|---|
| kanban.max_in_progress | None (no cap) | 2 | Clear B-04; konservatif untuk pilot |
| kanban.auto_decompose | true | false | Clear B-05; Supervisor manual decompose |
| kanban.auto_subscribe_on_create | true | false | Clear B-06; explicit subscribe |
| kanban.review_dispatch | true | true | Native; tetap perlu disiplin alur (H3) |

### 2.3 Delegation Config (N05)

| Key | Current | Recommended | Alasan |
|---|---|---|---|
| delegation.backend | default | model_map (kandidat) | Route per-task: economical (GLM Flash) vs reasoning (gpt-6-astra/gpt-6.2-sol) |
| delegation.max_concurrent_children | 1 | 2–3 (setelah load test) | Konservatif untuk pilot |
| model_map options | (none) | fast=glm-5.3-flash, deep=gpt-6-astra | GLM First untuk rutin; reasoning untuk kompleks |

### 2.4 Fallback (setelah A2/A3)

| Key | Current | Recommended | Alasan |
|---|---|---|---|
| fallback chain | 1 (glm-5.2 tamsroute) | 2–3 entries | tamsroute down → alternative provider |

---

## 3. Perbedaan Aktual vs Direkomendasikan

| Area | Aktual | Direkomendasikan | Gap |
|---|---|---|---|
| Profiles | 1 (default) | 6 permanent profiles | Butuh A1-lite (N02) |
| Delegation backend | default | model_map (kandidat) | N05 evaluasi + Owner approval |
| Kanban config | auto_decompose=true, max_in_progress=None, auto_subscribe=true | false, 2, false | Set di profile pilot (N06) |
| Fallback | 1 entry | 2–3 entries | Butuh A2/A3 |
| Dashboard | not running | running untuk GUI config | Start saat N02 |
| MoA reference models | gpt-5.5 + deepseek-v4-pro | evaluasi per role | N08 optimization |

---

## 4. GUI Configuration Checklist

Berdasarkan dokumentasi Hermes Dashboard (`hermes dashboard` port 9119):

| Menu GUI (docs) | Setting | Nilai efektif | Recommended | Restart? | Alternatif CLI | Status verifikasi |
|---|---|---|---|---|---|---|
| Config → Model | model.default | gpt-6.2-sol | (inherit) | Tidak | `hermes model` | UNKNOWN (dashboard not running) |
| Config → Delegation | delegation.model | glm-5.3-flash | (inherit) | Tidak | `hermes config set delegation.model` | UNKNOWN |
| Config → Delegation | delegation.backend | default | model_map (N05) | Tidak | `hermes config set delegation.backend model_map` | UNKNOWN |
| Config → Fallback | fallback chain | 1 entry | 2–3 | Tidak | `hermes fallback add` | UNKNOWN |
| Config → Auxiliary | auxiliary.* | glm-5.3-flash | (inherit) | Tidak | `hermes config set auxiliary.<task>.model` | UNKNOWN |
| Skills | skills list | 86 files | custom skills (N04) | Tidak | file system | UNKNOWN |
| MCP | hostinger | enabled | (inherit) | Tidak | config.yaml mcp_servers | UNKNOWN |
| Profiles (sidebar) | profile switcher | 1 profile | 6 profiles | Tidak | `hermes profile create` | UNKNOWN (GUI create unverified, B-14) |
| Chat | resume sessions | — | — | — | `hermes chat` | UNKNOWN |
| Models | model picker | — | — | Tidak | `hermes model` | UNKNOWN |

**Catatan:** Dashboard tidak running saat audit. Semua nilai efektif diverifikasi via CLI/config.yaml, bukan GUI. Kemampuan create profile via GUI belum terverifikasi (B-14). Status UNKNOWN untuk semua GUI menu karena dashboard tidak dijalankan dalam scope N01 (read-only, tidak start service).

---

## 5. Kandidat Struktur Enam Profiles

| # | Profile | Model | Provider | Tier default | Eskalasi via set-model | Skills kandidat | Credential scope |
|---|---|---|---|---|---|---|---|
| 1 | aspri | gpt-6.2-sol | openai-codex | Professional | — | superpowers, hermes-agent | Codex OAuth |
| 2 | supervisor | gpt-6.2-sol | openai-codex | Professional | — | superpowers:brainstorming, writing-plans, executing-plans | Codex OAuth |
| 3 | frontend | glm-5.3-flash | custom:tamsroute | Junior | glm-5.3 / gpt-6-astra | antislop-ui, p5js, ui-styling, TDD | tamsroute key |
| 4 | backend | glm-5.3-flash | custom:tamsroute | Junior | glm-5.3 / gpt-6-astra | debugging-patterns, defensive-programming, TDD, systematic-debugging | tamsroute key |
| 5 | tester | glm-5.3-flash | custom:tamsroute | Junior | glm-5.3 | e2e-testing, dogfood, requesting-code-review, verification-before-completion | tamsroute key |
| 6 | reviewer | gpt-6.2-sol | openai-codex | Professional | — | requesting-code-review, verification-before-completion, systematic-debugging | Codex OAuth |

**Documentation Agent & Knowledge Manager:** subagent/skill on-demand, bukan permanent profile.
- Documentation: subagent dari Supervisor atau Tester; skill `delivery`, `obsidian`
- Knowledge Manager: skill `hermes-agent` + auxiliary `curator` function

**Workflow interaction (tanpa scheduler custom):**
- **Kanban** = pekerjaan project yang persisten (task cards, DAG, review gate)
- **delegate_task** = pekerjaan pendukung sementara (side question, quick lookup, sub-task)
- **Skills** = prosedur kerja (TDD, review, debugging, verification)
- **Profiles** = identitas, tanggung jawab, konfigurasi role (model, credential, SOUL.md, terminal policy)

**Mencegah eksekusi ganda:**
- Supervisor create Kanban task → dispatch ke profile via Kanban (persisten)
- Jika Supervisor butuh info cepat → delegate_task subagent (sementara, bukan Kanban card)
- Satu dispatcher per board; tidak ada polling custom
- Kanban `auto_decompose: false` → Supervisor manual decompose, tidak duplikasi dengan delegate_task

---

## 6. Fitur yang Belum Terverifikasi

| Fitur | Status | Verifikasi yang diperlukan |
|---|---|---|
| Profile creation via dashboard GUI | UNKNOWN (B-14) | Start dashboard → coba create profile |
| Advanced Delegation runtime dengan model_map | UNKNOWN | Set backend=model_map → eksekusi delegate_task (N05) |
| Advanced Delegation runtime dengan profile_routes | UNKNOWN | Set backend=profile_routes → eksekusi (N05) |
| `/delegation` slash command behavior | UNKNOWN | Eksekusi di chat session |
| `/review` command behavior | UNKNOWN | Eksekusi di chat session setelah task |
| Codex App-Server runtime toggle | UNKNOWN | `/codex-runtime on|off` di chat |
| Profile credential isolation | UNKNOWN | Test: profile A tidak dapat baca credential profile B |
| MoA actual fanout behavior | UNKNOWN | Eksekusi user_turn dengan MoA enabled |
| Auxiliary model actual routing | UNKNOWN | Trigger auxiliary task (title, compression) dan verifikasi model |
| Gateway multiplex actual behavior | UNKNOWN | Start second profile via gateway |
| `hermes proxy` actual behavior | UNKNOWN | Start proxy dan verifikasi forwarding |

---

## 7. Risiko dan Batasan

| ID | Risiko | Severity | Batasan |
|---|---|---|---|
| B-01 | approvals.mode tidak eksplisit (smart assumed) | Menengah | Verifikasi runtime di N02 |
| B-02 | superpowers tidak pinned | Menengah | Pin sebelum pilot (D12) |
| B-03 | Fallback hanya 1 entry | Tinggi | Tambah setelah A2/A3 |
| B-04 | max_in_progress=None (no cap Windows) | Tinggi | Set di profile pilot (N06) |
| B-05 | auto_decompose=true (token waste) | Menengah | Set false di profile pilot (N06) |
| B-06 | auto_subscribe_on_create=true | Rendah | Set false di profile pilot (N06) |
| B-11 | Sandbox isolation belum tersedia | Menengah | Supervised-only (D28) |
| B-13 | Advanced Delegation runtime activation UNKNOWN | Menengah | N05 evaluasi |
| B-14 | Profile GUI create unverified | Rendah | Start dashboard di N02 |
| C1 | Execution middleware exception=fail-open | Tinggi | Manual oversight; bukan boundary tunggal |
| H1 | No hard budget enforcement | Tinggi | Manual oversight + provider limits (D21) |
| H3 | complete_task accepts ready+review; request_review can reassign | Tinggi | Disiplin alur downstream QA card |
| H4 | Native backup scope includes credential | Tinggi | Backup P02 PRIVATE; jangan full/quick |

**Tambahan baru dari N01:**
- `streaming.enabled: false` — streaming dimatikan; impact pada UX dan auxiliary
- `gateway.profile_routes: []` — multiplex aktif tetapi belum ada route profile
- `delegation.max_concurrent_children: 1` — sangat konservatif; mungkin perlu 2 untuk Supervisor+worker
- `moa.reference_models` menggunakan openrouter untuk deepseek — provider openrouter belum diverifikasi aktif

---

## 8. Rencana N02

**Tujuan:** Design dan dry-run konfigurasi 6 permanent profiles.

**Langkah:**
1. Start dashboard (`hermes dashboard`) untuk verifikasi GUI capability — clear B-14
2. Design config.yaml per-profile (YAML draft di repo project, belum diaktifkan)
3. Design SOUL.md per-role (N03 dry-run)
4. Verifikasi `hermes profile create` CLI behavior (dry-run, tidak execute tanpa A1-lite)
5. Verifikasi credential isolation antar profile (test plan, tidak execute)
6. Design delegation model_map options (fast=glm-5.3-flash, deep=gpt-6-astra)
7. Design Kanban board structure (satu board vs per-domain)

**Approval yang diperlukan:** A1-lite (membuat profile = ubah hermes home)

**Acceptance criteria:**
- AC-N02-1: 6 profile config drafts (YAML) tersimpan di repo project
- AC-N02-2: SOUL.md per-role draft tersimpan
- AC-N02-3: Eskalasi via set-model terdokumentasi (model per tier)
- AC-N02-4: Reviewer != developer policy terdefinisi
- AC-N02-5: Dashboard GUI capability terverifikasi (B-14 cleared)
- AC-N02-6: Tidak ada profile aktif dibuat tanpa persetujuan

---

## 9. Approval yang Diperlukan

| Approval | Untuk | Status |
|---|---|---|
| A1-lite (N02) | Membuat 6 profiles + SOUL.md per-role | Belum diberikan |
| A1-lite (N04) | Membuat custom skills | Belum diberikan |
| A1-lite (N06) | Board init + config keys pilot per-profile | Belum diberikan |
| Plugin approval (N05) | Konfigurasi delegation.backend=model_map (plugin sudah enabled) | Belum diberikan |
| A2/A3 (N07) | Provider routing + paid smoke | Belum diberikan |
| D12 | Pin superpowers revision | Belum diberikan |

---

## 10. Pisahan Status

| Kategori | VERIFIED | DOCUMENTED | UNKNOWN | LIMITED |
|---|---|---|---|---|
| Model & Provider | 7 | 0 | 0 | 0 |
| Fallback | 2 | 0 | 0 | 0 |
| Delegation | 6 | 0 | 1 (runtime model_map) | 0 |
| Advanced Delegation | 4 | 2 | 1 (runtime activation) | 0 |
| Auxiliary | 7 | 0 | 0 | 0 |
| MoA | 4 | 0 | 1 (fanout behavior) | 0 |
| Kanban | 8 | 0 | 0 | 1 (max_in_progress) |
| Profiles | 4 | 0 | 1 (GUI create) | 0 |
| SOUL/Skills | 4 | 0 | 0 | 0 |
| Approvals | 4 | 0 | 1 (mode) | 0 |
| Memory/Compression | 8 | 0 | 0 | 0 |
| MCP | 1 | 0 | 0 | 0 |
| Dashboard/Gateway | 3 | 0 | 1 (GUI menus) | 0 |
