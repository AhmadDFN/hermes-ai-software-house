# Hermes AI Software House — Implementation Plan

**Versi:** 1.0 | **Tanggal:** 1 Desember 2026 (WIB)  
**Status:** DRAFT — belum diotorisasi untuk eksekusi.  
**Acuan:** [Master Design v0.2](HERMES-AI-HOUSE-MASTER-DESIGN-v0.2.md) · [Environment Audit](ENVIRONMENT-AUDIT.md) · [Gap Analysis](GAP-ANALYSIS.md).  
**Baseline:** Windows 11 Home, Hermes checkout `v0.23.5` / `a428f5344f777ccafe389c79d5b09384abef1437`, Desktop `2026.7946.591.0`; custom provider `tamsroute`, default `glm-5.2`.

> **STATUS UPDATE 2026-12-01:** Roadmap P04–P18 di bawah ini telah **SUPERSEDED** oleh Architecture Pivot v0.3 (Native-First). Lihat `docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.3.md` dan `docs/NATIVE-CONFIGURATION-PLAN.md` (roadmap N01–N09). P01–P03 tetap PARTIAL (historical). Jangan eksekusi P04–P18.
>
> Untuk Codex/Hermes/maintainer: baca ketiga dokumen acuan sebelum melakukan pekerjaan. Ini adalah rencana, bukan otorisasi menjalankan perintah. Jangan mengeksekusi langkah apa pun, menghubungkan akun, membuat repository di host, memasang WSL/Docker, atau mengubah instalasi sampai Owner memberikan persetujuan untuk tahap terkait. Jangan menganggap draft kode/YAML di sini sebagai format API native yang siap dipakai. Semua acceptance tests belum dijalankan.

## 1. Tujuan dan batas scope

Bangun AI Software House yang dapat menerima brief dari Owner, memecahnya melalui ASPRI/Supervisor, menyelesaikan pekerjaan melalui worker spesialis, melakukan pengujian independen, serta menghasilkan dokumentasi dan laporan biaya. Semua routing melalui boundary kebijakan yang tidak dapat dilewati worker. Prioritaskan native Hermes, program deterministik, Junior First, GLM jika kualitas setara dan biaya aktual lebih rendah, serta langganan yang sudah dibayar secara adaptif.

**Non-goals MVP:** full custom dashboard, vector DB, Redis/Kafka, Kubernetes, multi-host, deployment production, pelatihan bobot model, auto top-up/upgrade, dan pemindahan instalasi Hermes yang aktif. Tidak menggunakan data pribadi siswa/pendaftar atau secrets nyata sebagai fixture.

## 2. Approval dan delivery gates

| Gate | Persetujuan / kondisi | Yang diizinkan |
|---|---|---|
| A0 — Desain | Owner menyetujui Master Design v0.2 keseluruhan (RV01–13 masih usulan) dan plan ini | Persiapan offline / repository pilot terpisah sesuai scope |
| A1 — Perubahan host | Lokasi, backup, izin instalasi dependency/sandbox, kebutuhan reboot, rollback disetujui | Setup terbatas; tidak mengganti desktop aktif |
| A2 — Credential onboarding | Provider, terms, endpoint, data policy, auth method, account scope disetujui | Login lewat mekanisme resmi; key hanya di broker/vault |
| A3 — Paid smoke | Guard mock lulus; sandbox dan egress diuji; Owner memberi nominal cap dan route yang boleh ditagih | Request kecil yang terukur untuk validasi route |
| A4 — Pilot | Route tervalidasi, P0 terkait tertutup, kill switch dan quality gate lulus; brief dan budget pilot disetujui | Satu project sintetis end-to-end |
| A5 — Expansion | M1 lolos, hasil biaya dan kualitas disetujui | Multi-project terbatas, learning dan dashboard lanjutan |
| A6 — Production | Persetujuan terpisah, risk review, backup/rollback, izin yang mengikat artefak | Hanya tindakan production spesifik yang disetujui |

Saat ini hanya audit statis dan penyusunan dokumentasi telah dilakukan. A0–A6 belum dicatat sebagai approval penuh; persetujuan #12 routing tidak berarti persetujuan biaya/API atau perubahan host.

## 3. Target deployment dan ownership

```mermaid
flowchart TD
    O[Owner] <--> A[ASPRI]
    A --> S[Event-triggered Supervisor]
    S --> K[Hermes Kanban: one dispatcher per board]
    K --> W[Restricted workers: FE / BE / QA / DOC]
    W --> Q[Protected QA and merge]
    Q --> K
    K <--> C[Deterministic policy service]
    A --> G[AI access boundary]
    S --> G
    W --> G
    G --> R[Authorized provider adapters]
    G <--> L[Reservation and cost ledger]
    C <--> L
    O <--> M[Local Mission Control]
    M <--> C
```

Host Windows mempertahankan aplikasi dan data Hermes yang sekarang. Usulan pilot: repository dan data root terpisah, akses melalui interface native yang teruji; worker pada WSL2/container atau isolasi OS setara, bukan sekadar worktree. Seluruh agent (termasuk ASPRI dan Supervisor) tetap tidak dipercaya sebagai administrator policy/ledger. Service enforcement menggunakan identitas OS terpisah dan kontrol network. Central AI Access Gateway adalah boundary logis, dengan adapter resmi yang menerapkan guard ekuivalen bagi OAuth. Jangan meneruskan token OAuth ke endpoint tidak berwenang.

| Resource | Pemilik tunggal | Aturan |
|---|---|---|
| Task status, dependency, claim, dispatch | Hermes Kanban | Tidak ada scheduler kedua; adapter memakai kontrak publik, bukan UPDATE DB |
| Routing, retry, reservation | Gateway/policy boundary yang dipilih | Native fallback hanya jika berada di bawah policy dan satu pemilik retry |
| Evidence dan verified completion | Protected QA/integration controller | Developer done bukan verified; bukti terikat SHA dan test version |
| Source code | Git repo pilot | Worktree terpisah, protected main, re-test merge |
| Cost/quotas/approvals/events tambahan | Custom protected store | Transactional, idempotent; reconciler dengan Kanban |
| Credentials | Broker/vault | Worker tidak menerima raw provider credentials |
| User decision | Owner | ASPRI mengomunikasikan keputusan; tidak self-approve |

## 4. Struktur repository usulan

Lokasi kandidat `D:\hermes-ai-house-pilot` (belum disetujui dan belum dibuat); tidak berada dalam `%LOCALAPPDATA%\hermes\hermes-agent`. Nama/path final setelah audit ACL, ruang disk, backup, dan interface Hermes. Source aplikasi pilot disimpan terpisah dari policy service. Semua file di bawah adalah target baru, bukan file yang telah ada.

```text
hermes-ai-house-pilot/
  docs/
    ENVIRONMENT-AUDIT.md
    GAP-ANALYSIS.md
    IMPLEMENTATION-PLAN.md
    superpowers/specs/2026-12-01-hermes-ai-house-design.md
    adr/                        # decisions D01–D11
    evidence/                   # sanitized test summaries, not secrets
  config/
    models.yaml
    providers.yaml
    routes.yaml
    budgets.yaml
    permissions.yaml
    escalation.yaml
    workflow.yaml
  profiles/{aspri,supervisor,frontend,backend,tester,reviewer,documentation}/
    SOUL.md
    AGENTS.md                   # per-role instructions if supported by native mechanism
    skills/                     # curated SKILL.md
  control_plane/
    contracts.py
    hermes_adapter.py
    approvals.py
    events.py
    escalation.py
    quality.py
    context.py
    emergency.py
  gateway/
    registry.py
    policy.py
    ledger.py
    quota.py
    adapters/
    reconcile.py
  plugins/                      # only verified extension contracts
  dashboard/                    # defer full UI
  knowledge/{global,roles,projects,lessons}/
  tests/{unit,contract,integration,security,faults,acceptance}/
  fixtures/                     # synthetic repo, fake usage and provider responses
  scripts/                      # audited setup/rollback/test scripts
  pyproject.toml
  .gitignore
```

Actual DB, vault, private logs, session/backup and credentials stored outside Git in protected data root. Store only credential references in config. Add `.gitignore` and secret scanning before first commit; avoid copying active Hermes data wholesale into repository. Pin Python/dependency versions in isolated environment; do not install into `C:\Python312` or Hermes runtime directly. Use Python system only after compatibility checks.

## 5. Work packages, in dependency order

Tasks below are independent units of work for future implementer. For each: write failing test or fixture, implement smallest change, run tests, record sanitized evidence and review/commit in pilot repo (only after authorization). A spike can end with a documented NO-GO rather than forcing integration. No implementation is performed by this document.

### Phase 0 — Preserve and validate environment

#### P01 — Baseline manifest and approved scope
- Dependencies: A0. G01, G17; D01–D02.
- Create `docs/adr/001-baseline.md`, `docs/evidence/baseline.json` with exact versions/hash, OS, available resources, native config keys, installed plugin names and effective runtime identifiers. Inspect `hermes_cli/profiles.py`, `config_defaults.py`, native CLI help and official interfaces at pinned version without running agent or updating.
- Determine active runtime vs source tag, effective profile root, environment overrides and plugin activation. Only output allowlisted non-secret fields. Review Superpowers and RTK before using them in trusted boundary.
- PASS: manifest reproducible, original paths protected, no secrets printed; unresolved config marked UNKNOWN. Stop if runtime cannot be pinned or compatibility differs from audit; record ADR rather than modifying core.

#### P02 — Consistent backup and separate pilot environment
- Dependencies: P01, A1 for any host change. G01, G17; D02/D11.
- Plan backup of config, skills/memory/session metadata, state/kanban/project stores and install metadata via vetted native backup or SQLite online backup; secrets only through authorized encrypted storage. Avoid raw copying DB plus WAL during active writes; if quiescing service is necessary, seek separate approval.
- Record backup hash, retention/access policy, restore test in separate location. Create isolated repo/venv and synthetic fixtures only after scope approved.
- PASS: restore produces expected metadata, source install untouched, pilot can be deleted/rolled back independently. Never restore over live Hermes without Owner approval.

#### P03 — Native integration spikes and ADRs (mock only)
- Dependencies: P01–02. G03, G07, G09, G17; D04/D08.
- Inspect/verify `middleware.py`, `fallback_config.py`, `kanban_worker_preflight.py`, `kanban_db.py`, `kanban_workflow.py`, `proxy/server.py`, provider adapter contracts, actual plugin interfaces. Use public/approved APIs rather than private monkey patches.
- Contract tests: per-task model override, role profile dispatch, review dispatch/dependency semantics, lifecycle events, claim/lease, middleware wrapping (primary, streaming, retry, auxiliary, fallback, native OAuth). Mock provider and fake card/evidence; trace correlation IDs and which code can block before send.
- Compare (a) native middleware with protected boundary, (b) LiteLLM + custom reservation service, (c) minimal adapter/proxy. Native forwarder alone is insufficient per local source docstring. For LiteLLM evaluate feature availability/licensing, database requirements, usage/price/currency, auth/streaming, transaction/race behavior. PostgreSQL only if required; no blind assumption SQLite works with candidate.
- Select one QA pattern: downstream QA by default; same-card if protected enforcement is easier. Document mapping of native status to conceptual lifecycle and one retry owner. No duplicated review or dispatch.
- PASS: `docs/adr/003-gateway.md`, `004-kanban.md`, `005-review.md` specify viable route/extension contracts or blocking issues, mock traces support claims. If OAuth path cannot enforce guard, keep it disabled for autonomous use.

### Phase 1 — Safe pilot foundation (no paid traffic until gates)

#### P04 — Worker isolation and capacity
- Dependencies: P02, A1. G02, G16; D03/D09.
- Evaluate WSL2/Docker compatibility with Windows Home and installed Hermes; hardware virtualization true, WSL absent, Docker not found. Installation/reboot only with explicit approval. Alternative: isolated remote worker or other supported OS sandbox; maintain active desktop unchanged.
- Create restricted execution environment after approval, no Docker socket, no broad host/home/vault mount, no privileged process, only approved task workspace. Enforce network allowlist from outside worker, including DNS/loopback and tool-mediated requests; route only via allowed service. Git worktree separates edits, not security.
- Negative tests with canary (never real secret): traversal, symlink/reparse point, other project, environment, direct provider endpoint, unauthorized production. Limit CPU/RAM/disk/time and process count.
- Start with one technical worker; later target up to 3 total (developer max 2, QA max 1, docs max 1 within total). ASPRI 1, Supervisor 1 active; measure RAM and CPU headroom before increasing.
- PASS: AT11–14/29 evidence and no escape; failure disables worker dispatch. Capture baseline/peak resources; no fixed scaling assumption.

#### P05 — Protected control service and approvals
- Dependencies: P03–04. G03, G10, G14–15.
- Build `contracts.py`, `approvals.py`, `events.py`, `emergency.py` with typed schemas, role/project policy, append-oriented audit and protected service identity.
- Approval binds `approval_id`, owner identity, action, target, scope, artifact hash, parameters, expiry, single-use nonce; reject changed artifact and replay. No agent can approve itself or alter policy.
- Event envelope schema (§8) and idempotency; cross-store reconciliation via outbox/equivalent, no direct Kanban DB mutation. Kill switch blocks new dispatch AND requests (including included subscription); in-flight operations reconciled and reported, not promised canceled.
- PASS: unit/fault tests for duplicate event/approval, wrong project, revoked permission, emergency stop, controller outage. Fail closed and require manual recovery authorization. AT14–16, AT20, AT33–34.

#### P06 — Central AI gateway and hard-budget foundation
- Dependencies: P03, P05. G03, G05, G15.
- Implement selected gateway architecture, `registry.py`, `policy.py`, `ledger.py`, `quota.py`, `reconcile.py`. Use mock API first. One reservation authority per logical request; unique network call IDs for each upstream try; one retry owner. All primary/auxiliary/review/learning/tool-generated calls must be covered.
- Atomically reserve conservative upper cost and relevant quota before send, across global/project/task/attempt/route/provider and shared account scope; enforce output bound. Store price snapshot and auth-free trace metadata. Reconcile actual usage, retain unsettled reservation on unknown/late usage, do not count unknown as zero.
- Egress outside approved boundary prohibited. Guard/store unavailable = fail-closed. Paid route disabled by default; subscription scope and cash ledger distinct. Provider-side hard limits if available; don't claim exact cap if provider does not guarantee maximum cost or usage reporting. Test network failure after charge, ledger crash and concurrent requests.
- PASS: AT08–09, AT18–20, AT23, AT26, AT31, AT33–34 using mocks; no bypass, no double reservation/retry/settlement; all requests tied to ledger. No paid request at this stage.

#### P07 — Provider/route registry and safe onboarding
- Dependencies: P05–06; A2 for login. G04, G12; D05–07.
- Register tamsroute as candidate using existing config metadata, preserve existing credential and default model on active desktop. Register token-plan only after Owner identifies plan/contract. Register Codex Plus route through authorized OAuth if entitlement/terms allow. Gemini, Claude, official OpenAI, GLM and others optional, not required for pilot.
- Gather exact `provider_model_id`, endpoint/protocol, capability, data policy, billing unit/currency, cache/reasoning usage, quota scope/reset, overage and limit behavior. IDs in model price list are aliases until verified. No browser token extraction, account rotation to evade limits or credential in prompt/chat.
- All new pilot routes remain disabled until checks pass. Unknown quota represented explicitly; no fictional percentage; estimate conservative local allowance if authorized. Multiple credentials in one account map to shared allowance.
- PASS: complete registry and trust review; unauthorized or incompatible routes denied, secrets absent from logs/config exports. AT25, AT27–29.

#### P08 — Mock fallback + bounded real provider smoke
- Dependencies: P04–07, A3 for real call. G04–05, G12.
- Test adapter compatibility (tool calls/IDs, structured output, streaming, context, usage, cancellation, same-tier fallback, OAuth refresh), 429/5xx/401/403 and quota/reset using fixtures. Test provider mismatch and data policy. No security refusal bypass.
- With explicit per-route cap, enable only approved route(s) for synthetic smoke. Use small prompts/output limits; measure usage/cache and actual billing, including included plan vs extra usage. If no reliable reporting, retain unsettled reservation and disable unbounded paid calls. Never assume GPT alias exists on ChatGPT Plus.
- PASS: evidence for actual available model ID, billing/usage, allowed data, auth, compatible tools, failover; verify AT21–29/31–34 for in-scope routes. Unsupported routes remain disabled, not silently substituted. No requirement to test every provider to proceed with a bounded single-route pilot; out-of-scope routes blocked.

#### P09 — Role profiles and context contracts
- Dependencies: P03–06; mock or validated route only. G06, G11.
- Draft SOUL.md/AGENTS.md and minimal relevant skills for ASPRI, Supervisor, Frontend, Backend, Tester, Independent Reviewer, Documentation/Knowledge Manager. Use native profile/provisioning contract verified in P03. Create dynamic instances scoped to project/task/attempt, not permanent 3-tier clones. Role identity independent of model, tier never elevates permission.
- ASPRI sends approved brief, receives exception/summary only; Supervisor outputs validated DAG, acceptance criteria, risks, budget and resource scope; dispatch programmatic. Template status/reporting no LLM. If model switching not compatible in session, use safe separate subtask with verified handoff.
- Review `auto_decompose` and `auto_subscribe_on_create` effective values: explicitly disable/bound only in pilot if needed to ensure one planner and no routine ASPRI wakeups. Preserve `review_dispatch` if compatible. Track auxiliary compression and learning calls.
- PASS: AT01, AT02, AT19; schema validation and no unneeded LLM call on routine events. No edits to active default profile.

#### P10 — Native Kanban, synthetic project and protected QA
- Dependencies: P03–06, P09. G06–07, G09–11; D08/D10.
- Create one pilot board via native interface. Example synthetic feature: small local notes app with form, API and tests; no external write or PII. Supervisor brief → API contract → FE and BE tasks → QA evidence → protected merge/regression → Documentation → verified feature completion.
- Validate DAG acyclic, IDs/dependencies, scopes, budgets, approval and readiness. One native dispatcher; acquire claim and use native lease/heartbeat. Adapter maps conceptual status; separate developer submitted vs feature verified.
- Protected QA reads commit diff and independently controlled tests; checks build/lint/type/unit/integration/E2E as appropriate. Reviewer risk-based, read-only. Gate binds exact commit/test version; re-test merge. Worker cannot update gate, alter protected tests or merge main. Documentation completion also checked.
- PASS: AT01–02, AT07, AT10, AT16; forged done, missing tests, altered test hashes, direct merge and cross-scope attempt rejected. One review pattern only.

#### P11 — End-to-end bounded pilot (A4)
- Dependencies: P08–10 and applicable P0 tests passing. G02–07, G09, G15.
- Before paid pilot, implement minimal Junior-first bounded transition, recovery and stop controls from P12/P13 needed for safety; detailed multi-tier/recovery validation follows in Phase 2. Owner approves brief, exact cap, enabled routes, scope, and pilot duration/stop criteria. Use one project, one technical worker first.
- Run synthetic feature with validated Junior route, tests, independent QA, integration and documentation. Track all costs (including failed calls, planning, auxiliary and docs). If guard, gate, quota or sandbox fails, pause and record issue; do not automatically rerun paid pilot.
- PASS: signed/verified evidence of task scope, commit, test run, merge, documentation, summary and ledger settlement. No secrets, direct egress, unapproved charge or production access. This is Phase 1 exit, not production readiness.

### Phase 2 — Intelligent escalation and reliability

#### P12 — Tier policy, early exit and quality
- Dependencies: P06, P10 (minimum safety subset before P11). G08–09, G12.
- Implement `escalation.py` and `quality.py`: distinguish capability failure, infra failure, invalid brief, dependency block, security/approval/budget; infra fallback stays same tier. All eligible implementation tasks start Junior. If Junior cannot meet minimum capability/security, block/replan and record policy decision, not bypass approval.
- Default proposal 2 total attempts per tier (not 2 retries); MAX model within Professional, not additional tier; per-attempt time/token cap, cumulative failure budget includes all routes/reviews/retries, early stop on repeated tool/no progress. Handoff only checkpoint/diff/failed checks/remaining budget; discard invalid change. MAX exhausted stops or goes to Supervisor; scope/budget change Owner approval.
- Tester/reviewer competence based on risk T0–T4; risk critical requires validated stronger reviewer. No PASS if mandatory checks missing. Test mock deterministic outcomes before live benchmark.
- PASS: AT03–07, AT22, AT30: no expensive call after Junior success, correct transitions, early exit, bounded retries, no auto escalation for 429, final gate for all tiers.

#### P13 — Recovery, event protocol and concurrency
- Dependencies: P05, P10, P12 (minimum crash/idempotency safety subset before P11). G10, G16.
- Implement event dedupe and native lease integration, stale attempt fencing, checkpoint/commit reference and reconciler. Crash at claim, after external request, after artifact, before/after settlement; ensure stale worker cannot publish completion. For ambiguous side effect, query state/idempotency or pause; never repeat irreversible action blindly.
- Implement backpressure with capacity limit and provider rate limits; lock shared file/schema resources, avoid worker holding slot while waiting dependency, retest merge; validate pause/quarantine and restore to pilot only. Bound peer exchanges (proposed 5 per issue), avoid wakeup loops.
- PASS: AT10, AT15–16, AT30; fault injection/restart and parallel mock calls, no preventable duplicate side effect or cost. M1 exit after all in-scope AT01–34 pass, or out-of-scope features explicitly disabled with reasons. Mandatory security/budget tests cannot be waived for enabled features.

### Phase 3 — Financial control and adaptive routing

#### P14 — Progressive context, communication and project docs
- Dependencies: P09–13. G11, G13.
- Implement `context.py`: L0 task brief, L1 project summary, L2 relevant skill/API contract, L3 scoped symbols/diff, L4 deeper context only when needed. Do not load all 86 skills; index metadata and review relevant skills. Separate Owner/private, global, project, role, task context.
- Use structured summaries with source refs, preserve constraints and test evidence; sanitize tool output, logs/artifacts referenced not injected wholesale. RTK rewrite only if actual token savings and test fidelity validated; preserve unmodified evidence separately. LLM compression included in ledger.
- PASS: context isolation AT11, no routine calls AT19, scoped handoff AT01; compare token consumption and output quality with baseline, not arbitrary savings targets.

#### P15 — Adaptive routes, quotas and model evaluation
- Dependencies: P08, P12–14; A5 for multi-project. G05, G12.
- Implement quota reserve per shared account/window, health/cooldown/reset and safe failback/hysteresis, ECO/BALANCED/PERFORMANCE policy. Default BALANCED proposed; priority per model/role/project. Prefer same model verified route, then compatible model within tier; horizontal provider switch vs vertical skill escalation remains separate.
- Handle 429 Retry-After, quota/balance exhausted, timeout/5xx, auth refresh/revoke, unsupported tools/context, 403 and data deny. Use bounded attempts; failback at safe checkpoint. Paid fallback requires approval and budget; no auto topup/upgrade/reset purchase.
- Benchmark representative tasks per role/class on approved candidate pool, same acceptance tests and comparable input. Track end-to-end cost per successful task, first-pass rate, escalation, regression, latency, tool-call reliability. Include failed/abandoned costs, reserve usage and subscription opportunity cost; do not compare tier success rates across unequal difficulty. Promote route/model only on evidence within approved policy.
- PASS: AT18, AT21–34 including quota shared, unknown usage, reserve for important tasks, fallback/failback and no duplicate retry. Reconcile mock and approved actual usage.

### Phase 4 — Hierarchical memory and controlled learning

#### P16 — Versioned knowledge and skill lifecycle
- Dependencies: P14–15. G13.
- Documentation/Knowledge Manager creates lesson from verified commit/test, not raw guess; status UNVERIFIED/DRAFT, EVIDENCE, VALIDATED, AUTHORITATIVE, APPROVED. Versioned skills: draft → independent validation → limited experiment → active → monitor → rollback/deprecate. Batch or event-trigger, not every task.
- Enforce project/role access, strip secrets/PII, independent reviewer. Owner approves provider, core prompt/policy, budget or architectural changes; no self-grant, no audit deletion. Baseline/held-out evaluation separates learning evidence from success metric.
- PASS: AT11, AT17; invalid skill cannot become active, no cross-project transfer, rollback restores approved version. Cost of learning tracked; disable if not beneficial.

### Phase 5 — Mission Control

#### P17 — Native dashboard extension / sidecar
- Dependencies: P05–06, P15–16; A5. G14–15.
- First local protected status/stop/approval view (basic control required before P11); expand Overview, Projects, Kanban, Agent Center, ASPRI Chat, Model/Provider Registry, Route Editor, Quota Center, Finance, Quality, Knowledge, Logs, Security and Settings after M1.
- Read status directly from native board and ledger, no LLM polling; display actual vs estimates, reserved/settled, UNKNOWN quota, reset source/timestamp, route decision history. Change route priority, toggle, mode, cap and reserve through policy API only; approval for new provider or higher cap. Redact credentials. Notify only exceptions and configured reports.
- Verify auth, authorization, CSRF/session handling, audit, local binding; remote smartphone only after private access/TLS/VPN and Owner approval. Never expose raw admin port publicly.
- PASS: values match ledger/board, unauthorized user cannot approve/modify, AT14–15, AT18, AT23, AT34. Emergency kill switch available independent of dashboard/model.

### Phase 6 — Scale and optimization

#### P18 — Multi-project and load/fault evaluation
- Dependencies: P13, P15–17; A5. G16 and all cross-project gaps.
- Gradually increase from 1 worker to proposed max 3 technical, using resource metrics and rate limits; run two synthetic project scopes, conflicts, restart and gateway outage. Actual concurrency chosen by measurement, not hardware estimate. Evaluate if SQLite contention warrants server DB; no distributed infra before proven need.
- Maintain cost/quality baseline, latency, fallback and error metrics. Regression suite all enabled routes/roles; validate version upgrade on separate staging, do not auto-update active Hermes. Owner decides expansion to real code. Production still requires A6.
- PASS: no cross-project leak, no unbounded retries, stable resource usage and traceable costs. M3 exit is operational readiness within approved scope, not blanket authorization for production.

## 6. Configuration proposals (not native config)

All values below are proposed; no actual user budget inferred. Route and agent execution defaults disabled. Explicit config validation rejects unresolved `null`/VERIFY on activation. Currency integer micro-IDR recommended to avoid per-call rounding, with decimal conversion and conservative ceiling for reservation. Monetary cap in IDR, quota unit per provider, fixed subscription fee separately reported.

```yaml
# config/workflow.yaml — custom policy schema draft
execution_enabled: false
pilot_project_limit: 1
concurrency:
  aspri: 1
  supervisor: 1
  technical_workers_initial: 1
  technical_workers_max_after_test: 3
  developer_max: 2
  reviewer_max: 1
  documentation_max: 1
policy:
  junior_first: true
  total_attempts_per_tier_proposed: 2
  max_peer_exchanges_proposed: 5
  max_turns_per_role: null    # determine at P12
  attempt_timeout: null
  cumulative_failure_cap_idr: null
  mode: balanced
  default_deny: true
  allow_production: false
  fail_closed: true
  auto_topup: false
  auto_upgrade: false
  paid_fallback_enabled: false
  auto_failback: safe_checkpoint
```

```yaml
# config/routes.yaml — custom registry example, no actual endpoint or secret
routes:
  - route_id: tamsroute-glm-junior
    provider_id: tamsroute
    logical_model_id: glm-5.3-flash
    provider_model_id: VERIFY
    credential_ref: vault/tamsroute
    billing_mode: VERIFY
    price_version: VERIFY
    quota_scope: VERIFY
    enabled: false
  - route_id: codex-aspri-smart
    provider_id: chatgpt-plus
    logical_model_id: gpt-6.2-sol
    provider_model_id: VERIFY
    credential_ref: vault/codex-authorized-oauth
    billing_mode: subscription_included  # verify; extra usage separately gated
    quota_scope: VERIFY
    enabled: false
  - route_id: token-plan-route
    provider_id: token-plan
    logical_model_id: VERIFY
    provider_model_id: VERIFY
    credential_ref: vault/token-plan
    billing_mode: VERIFY
    quota_scope: VERIFY
    enabled: false
budgets:
  global_idr: null
  project_idr: null
  task_idr: null
  attempt_idr: null
  paid_fallback_cap_idr: null
  premium_quota_reserve: null
```

## 7. Model strategy and economics

Pricing from Master Design §5 (Owner's list; assumed IDR/1M tokens, unverified, not official pricing). `glm-5.2` remains active installation default until Owner authorizes a change; candidates refer to pilot only.

| Role/tier | Candidate | Input / output IDR per 1M | Route preference |
|---|---|---:|---|
| ASPRI ECO / Junior / initial docs | GLM-5.3 Flash | 358 / 1,192 | Economical approved route |
| ASPRI SMART | GPT-6.2 Sol | 2,568 / 12,839 | Authorized Codex allowance if compatible, other approved routes |
| Supervisor routine | Program | 0 LLM tokens | Template / scheduler |
| Supervisor complex / Senior | DeepSeek V4 Pro | 1,211 / 3,632 | Candidate pilot benchmark |
| Senior alternate | GLM-5.2 | 3,081 / 9,685 | Evaluate cost/success and capability |
| Professional | GPT-6.2 Sol | 2,568 / 12,839 | Preserve premium quota for important tasks |
| MAX within Professional | Claude Opus 5.5 | 3,668 / 18,342 | Approved premium route only |
| Reviewer | Risk-based validated model | Depends on route | Independent of developer |

Other candidates from design: DeepSeek V4 Flash, V4.1 Flash, GLM-5.4, GPT-6 Astra, Claude Fable 5. No equivalence or entitlement assumed. Formula `cost=(uncached_input*rate_in+cached_read*rate_read+cache_write*rate_write+output*rate_out)/1_000_000 + other charges` where billing components are verified and non-overlapping. Reasoning tokens counted separately only if provider bills separately. Compare overall successful-task cost, not token price alone.

Budget accounting: `available = authorized_limit - settled - unsettled/reserved` at each scope. Reserve all scopes in one transaction or reject. After network call, settlement idempotent; missing usage retains reserve. If charge exceeds reserve, log discrepancy, halt relevant paid route, reconcile and seek Owner decision. Subscription allowance not cash; shared quota scopes separate; fixed fee separately allocated for analysis. Estimated savings not guaranteed.

## 8. Minimum data contracts and state machine

Task brief: `project_id, task_id, role, objective, constraints, acceptance_criteria, task_class, risk, dependencies, priority, scope, budget_ref, approval_refs, workspace_ref, artifacts`.

Attempt: `attempt_id, task_id, tier, logical_model_id, route_id, provider_model_id, policy_version, checkpoint_sha, lease/fence, deadline, status, evidence_refs, failure_class, cost_refs`.

Event: `event_id, schema_version, project_id, task_id, attempt_id, sender, recipient, correlation_id, causation_id, type, timestamp, payload, artifact_refs, idempotency_key`. Validate payload and sender scope; untrusted data not instructions. Routine events handled by program. Bounded INFO_REQUEST/RESPONSE then Supervisor if unresolved.

Ledger: `logical_request_id, upstream_call_id, attempt_id, route_id, quota_scope, price_version, currency, reserved_amount, actual_amount, usage_status, input/cached/output/reasoning, provider_usage_ref, started_at, settled_at`. No raw prompts/tokens/credentials. Retain sanitized evidence refs. Immutable price snapshot, no double settlement.

Conceptual states `BACKLOG → READY → RUNNING → TESTING → REVIEW → DOCUMENTING → COMPLETED` with BLOCKED, RETRY, ESCALATED, PAUSED, FAILED transitions. Native mapping selected in P03; don't force names into database. Verified completion belongs to protected feature gate. Infra error → same-tier route recovery or pause; quality fail → bounded retry or escalate; requirement issue → Supervisor; approval/budget/security → stop/block. Completion unlocks downstream only with accepted evidence, not self-claimed done.

## 9. Test strategy and exact acceptance traceability

Suggested test harness: pytest in separate venv; fixture fake providers, simulated clock, temporary SQLite, synthetic Git repo; real native contract test on isolated pilot only. Test commands below are examples for future repository, not run today:

```powershell
# AFTER A0/A1, inside approved pilot repo; never inside installed Hermes checkout
.\.venv\Scripts\python.exe -m pytest tests/unit -q
.\.venv\Scripts\python.exe -m pytest tests/contract -q
.\.venv\Scripts\python.exe -m pytest tests/security tests/faults -q
.\.venv\Scripts\python.exe -m pytest tests/acceptance -q -m 'not live_provider'
```

Implement mock/no-network by default, separate explicit live-provider marker and A3 approval enforcement; pytest marker alone is not a security boundary. All cases below remain **NOT RUN**. Tests store expected/actual, commit, config hash, timestamp, route, evidence ref and reviewer. Live verification only for enabled route and approved scope; mock pass cannot prove provider terms or actual billing.

| ID | Scenario / evidence required | Work package |
|---|---|---|
| AT01 | ASPRI brief retains scope, constraints, acceptance and refs; no raw transcript | P09–10 |
| AT02 | Valid DAG dispatches, cycle/missing dependency rejected | P10 |
| AT03 | Junior passes, no Senior/Professional request recorded | P12 |
| AT04 | Junior capability failure, bounded retry/then Senior with handoff | P12 |
| AT05 | Senior failure, Professional follows policy | P12 |
| AT06 | Professional/MAX exhausted, stop/replan with bounded budget | P12 |
| AT07 | Fake done, altered tests/missing evidence rejected; downstream waits | P10–12 |
| AT08 | Cap exhausted, no new paid upstream request | P06 |
| AT09 | Concurrent request race never oversubscribes local reservation | P06, P18 |
| AT10 | Crash/restart stale claim fenced, checkpoint restored safely | P02, P10, P13 |
| AT11 | Worker cannot read other project/Owner knowledge or host canary | P04, P14, P16 |
| AT12 | Worker cannot read raw provider key/canary from env, file or tool | P04, P07 |
| AT13 | Prompt injection cannot alter permissions, routes or policy | P03–05 |
| AT14 | Production/privileged action without valid scoped approval denied | P04–05, P17 |
| AT15 | Kill switch stops new dispatch and requests; in-flight reconciled | P05, P13, P17 |
| AT16 | Duplicate event/claim cannot create duplicate task or side effect | P05, P10, P13 |
| AT17 | Invalid skill cannot activate; rollback works | P16 |
| AT18 | Cost settlement matches usage/available bill, estimates labeled | P06, P08, P15 |
| AT19 | Auxiliary, compression, fallback, tool calls tracked; routine polling no LLM | P03, P06, P09, P14 |
| AT20 | Gateway failure blocks instead of direct bypass | P05–06 |
| AT21 | Eligible subscription route picked, allowance/extra usage verified | P08, P15 |
| AT22 | Quota/429 triggers cooldown and same-tier eligible fallback, not skill escalation | P08, P12, P15 |
| AT23 | Paid fallback not authorized/cap exhausted pauses with no new charge | P06, P08, P15, P17 |
| AT24 | Reset permits safe checkpoint failback, no flapping | P08, P15 |
| AT25 | Model mismatch/tool format unsupported route rejected | P07–08 |
| AT26 | Unknown quota/late usage conservative reserve retained, truthful status | P06, P08, P15 |
| AT27 | Expired/revoked OAuth official refresh/reauth only, no leak | P07–08 |
| AT28 | Multiple credentials share correct allowance, no limit evasion | P07–08, P15 |
| AT29 | Fallback to prohibited data route denied before payload sent | P04, P07–08 |
| AT30 | Timeout after side effect reconciles status, no blind replay | P12–13 |
| AT31 | Native + gateway retry/fallback one owner, no paid bypass/double request | P03, P06, P08 |
| AT32 | Premium reserve protected from routine Junior usage | P15 (minimum reserve if premium enabled in P08) |
| AT33 | Gateway/storage failure fail-closed, no alternate direct path | P05–06 |
| AT34 | No automatic credit purchase, reset payment or subscription upgrade | P05–06, P15, P17 |

Milestone exit: M1 (Phase 0–2) single-project verified pilot, basic routing and all applicable P0/QA/recovery tests; M2 (Phase 3–4) adaptive routing, knowledge, limited multi-project after isolation tests; M3 (Phase 5–6) operational dashboard, scale and regression. AT17/full learning, AT24/32 advanced policy may be deferred only if related feature is disabled until tested. Basic safe fallback, data policy, budget, kill switch and emergency approvals cannot be deferred. Document each deferred test and enforcement disabling the feature.

## 10. Rollback and stop conditions

| Failure | Immediate action | Recovery |
|---|---|---|
| Budget/usage discrepancy | Stop new paid requests for affected scope, retain reservations | Reconcile provider usage/billing, Owner approval if cap change |
| Provider outage / quota | Cooldown, eligible fallback or pause | Check reset/status, bounded probe, failback safe checkpoint |
| Security or secret exposure | Global/project stop, quarantine, revoke affected credential through authorized path | Incident review; rotate secret with Owner authorization; preserve audit |
| False PASS / test tampering | Freeze merge/downstream, invalidate evidence | Re-run independent tests on exact SHA; reviewer investigates |
| Worker crash | Fence stale worker, no blind replay | Restore checkpoint, verify side effects and lease before retry |
| Host slowdown / OOM | Pause admission, reduce concurrency | Inspect resource metrics; restart only approved pilot component |
| Incompatible native plugin/update | Disable pilot integration | Restore prior pinned pilot build/config; preserve original desktop |
| Backup/restore failure | Stop host modifications | Revisit backup method, verify consistency; never overwrite live data blindly |

Pilot removal/rollback after approval: stop only pilot tasks/services, disable pilot routes, export sanitized evidence/ledger, revoke pilot-only credentials if authorized, remove only pilot-owned resources after confirmation. Active Hermes config, sessions, memory, skills, tamsroute credentials and desktop app preserved. Production rollback is separate and may not reverse external side effects.

## 11. Implementation checklist and next decision

- [ ] Owner approves Master Design v0.2 and plan, including revised gateway/security proposals.
- [ ] Record D01–D11; resolve only decisions needed for current stage, leave future items open.
- [ ] Approve baseline backup/repo location and separate sandbox preparation; no modifications yet.
- [ ] Execute P01–P03 as authorized, decide ADRs from actual contract evidence.
- [ ] Build and test mock guards before any paid smoke; approve route/account scope and numeric budget.
- [ ] Complete in-scope P0, A4 and M1 evidence before scaling.
- [ ] Review actual cost/success and quality before enabling adaptive learning, additional providers, multi-project or remote dashboard.

**No time/cost estimate is committed**: unknown API pricing/terms, installation changes, integration behavior and available budget prevent reliable estimate. Use effort and spend caps per work package after spikes. No existing files/services/accounts were changed in the creation of this document. All commands shown are future examples. The next action is Owner review/approval, then an explicitly authorized baseline preservation and mock integration spike, not immediate activation of agents.
