# CHANGELOG

## N07 — Native Fallback Configuration & Organization Awareness Checkpoint — 2026-12-02

- Organization Awareness PASS dicatat berdasarkan konfirmasi smoke test Alfina oleh Owner pada sesi baru (penyebab kegagalan sebelumnya: session context).
- Native `fallback_providers` dikonfigurasi via CLI dan diverifikasi static (`fallback list` + `fallback check --json`, tanpa `--live`/inference): `aspri`=`[openai-codex/gpt-6-sol]`, `supervisor`=`[9routers/hermes-max, openai-codex/gpt-6-sol]`, `frontend`/`backend`=`[9routers/hermes-smart, openai-codex/gpt-6-sol]`, `tester`=`[9routers/hermes-smart]`, `reviewer`=`[]`.
- `FALLBACK_BLOCKED`: `hermes-eco` (`aspri`), `Nous Free` (`tester`), `cx/gpt-5.6-sol-review`/alternatif (`reviewer`). Snapshot privat: `C:\Users\ASUS\AppData\Local\hermes\backups\N07-fallback-20261202\`. Primary model/provider, `default` profile (`SHA-256` cocok), Combo 9Router, guard, SOUL, skills, plugins, Kanban, dan core tidak diubah.

## Sinkronisasi dokumentasi primary provider & main model — 2026-12-02

Owner mengatur provider dan main model ketujuh profile secara manual melalui Hermes GUI; verifikasi dilakukan secara offline via `hermes [-p <profile>] config get model --json` (tanpa membaca raw credential dan tanpa runtime verification). Semua tujuh profile memakai `model.provider=9routers`; main model CLI: `default=hermes-eco`, `aspri=cx/gpt-6-sol`, `supervisor=hermes-smart`, `frontend/backend/tester=hermes-eco`, `reviewer=hermes-independent-reviewer`. Ketidaksesuaian tercatat terhadap matrix Desktop Commander pada `default` dan `aspri` (DC mencatat `hermes-smart`). Konfigurasi Hermes, fallback, Combo 9Router, laporan historis, dan status readiness N07 tidak diubah.

## Housekeeping identitas agent — 2026-12-02

Enam profile memakai display name native Hermes dan identitas SOUL Bahasa Indonesia: Alfina (aspri), Raka (supervisor), Naya (frontend), Arga (backend), Aulia (tester), Dimas (reviewer). ID teknis sengaja dipertahankan; tidak ada rename directory, profile baru, penghapusan, atau perubahan model/provider/routing/guard/board/session/memory/skills. Snapshot privat 12 file: `C:\\Users\\ASUS\\AppData\\Local\\hermes\\backups\\agent-identity-20261202` (manifest SHA-256 `0cd8bd9e8bf89b441ae4e7809a4ef3e4537adc2d12d69c96ae92ea86416031f3`). `hermes profile list` memverifikasi tampilan nama di CLI; sidebar Desktop belum diperiksa. AGENTS.md tidak diubah: approval prompt timeout, bukan consent.

## N07-A — Pilot Preflight & Access Readiness

Tool allowlist per profile via platform_toolsets.cli + no_mcp. Hostinger MCP disabled per-profile (enabled=false). fallback_providers=[] dan auxiliary.free_only=true pada keenam profile. Board ai-house-pilot diarsipkan (0 tasks, recoverable). Delegation dihapus dari ASPRI CLI allowlist; profile_routes configured tapi BLOCKED. Skill escalation-handoff diperbarui dengan instruksi toolset eksplisit. Fixture PPDBM-SYN dan MOODLE-SYN dibuat (4/4 test PASS). Snapshot: backups/N07-A-before-20261201-195443.zip.

## N06 — Native Configuration, Delegation & Kanban

Config keenam profile diterapkan via `hermes -p <role> config set`. ASPRI: backend=profile_routes, default route=supervisor. Supervisor+FE+BE+Tester+Reviewer: backend=default. MoA off, Hostinger MCP off, inherit_mcp_toolsets=false, child_timeout=300s, max_iterations=12, max_spawn_depth=1, orchestrator_enabled=false. Board pilot `ai-house-pilot` dibuat kosong (0 tasks). review_dispatch=false (downstream QA card sebagai satu-satunya mekanisme review). Default profile tidak diubah. Snapshot: backups/N06-before-20261201-190639.zip.

## N05 — Evaluasi delegasi dan session (tanpa aktivasi)

Koreksi kesimpulan N04: Desktop RPC membuat/membuka sesi; Sessions API membuat row. Kemampuan ASPRI melakukan perpindahan UI sendiri belum terbukti. Draft memilih profile route untuk brief sementara dan override per kartu untuk tier. Dua skill existing diselaraskan. Lokasi snapshot sebelum edit dan prosedur pemulihan: docs/reports/N05-ADVANCED-DELEGATION-EVALUATION.md. Laporan historis N03–N04 tidak ditulis ulang.

## 2026-12-01 — N04 Skills & Native Project Management selesai

- 4 custom skills dibuat (non-duplicative): ai-house-project-management, ai-house-cost-intelligence, ai-house-escalation-handoff, ai-house-quality-gate
- Skills mapping: aspri/supervisor (4 skills), tester/reviewer (2), frontend/backend (1)
- 44 bundled + 15 superpowers + 9 relevant existing skills per profile (reuse first, no duplication)
- Native desktop_project tool verified (SOURCE): list/create/switch; projects.db per-profile (7x, 0 projects)
- Session creation: LIMITED (no native programmatic create; implicit via chat)
- RV20-RV25 tercatat (D37-D42): automatic project recognition, lifecycle manager, session organization, workspace separation, duplicate prevention, project-based Kanban
- SOUL.md updated: aspri (project management + Main Office/Project Room), supervisor (project-scoped planning + shared pool), specialists (skill references)
- Previous Tasks 10/12: R03+R04 completed; session-scoped todo limitation documented
- docs/reports/N04-SKILLS-AND-PROJECT-MANAGEMENT.md
- New blockers: B-15 (no native session create), B-16 (project-Kanban link), B-17 (MoA still enabled), B-18 (profile fallback), B-19 (credential inheritance), B-20 (Hostinger MCP)

## 2026-12-01 — N03 Organization Policy & Role Refinement selesai

- Master Design v0.4 ditulis: memadukan v0.2 konsep + v0.3 native-first + RV15-RV19 + N02 kondisi + batasan keamanan + roadmap N01-N09
- Traceability matrix RV01-RV19: bedakan NATIVE / POLICY / DEFERRED / RUNTIME_VERIFICATION_NEEDED
- 6 SOUL.md di-refine: aspri (Adaptive Cost Intelligence + autonomous decision), supervisor (task classification T0-T4 + adaptive entry tier), frontend/backend (structured handoff + escalation), tester (failure classification + false PASS prohibition), reviewer (risk-adaptive + independence)
- Documentation drift fixed: AGENTS.md (hapus Deterministic Control Plane + Junior First -> Adaptive Entry Tier), PROJECT-STATE (hapus duplikat + update fase), PROGRESS (update status), DECISIONS (D29-D36 + RV15-RV19), BLOCKERS (B-03/B-05/B-06/B-13/B-14 diselaraskan), NEXT-STEPS (N03 selesai), CHANGELOG
- Default profile dan config.yaml tidak berubah
- Kandidat skills N04: aspri-cost-intelligence, adaptive-tier-selection, supervisor-task-planning, escalation-and-handoff, independent-quality-gate, provider-fallback-policy, project-knowledge-management, controlled-continuous-learning

## 2026-12-01 — N02 Organization Profiles selesai

- 6 profiles dibuat via `hermes profile create --no-credentials --no-alias`
- aspri, supervisor, reviewer: gpt-6.2-sol / openai-codex
- frontend, backend, tester: glm-5.3-flash / custom:tamsroute
- SOUL.md per-role ditulis (ringkas, spesifik)
- Delegation config: max_children=1, max_iterations=30, reasoning=medium
- Kanban config: auto_decompose=false, auto_subscribe_on_create=false
- Status: CONFIGURED — AUTH PENDING (no credentials copied)
- Default profile tidak berubah (◆ default gpt-6.2-sol)
- B-14 RESOLVED (profile creation via native CLI verified)

## 2026-12-01 — N01 Native Configuration Audit selesai

- Read-only audit konfigurasi Hermes aktual
- docs/reports/N01-NATIVE-CONFIGURATION-AUDIT.md
- Native Capability Matrix diperbarui
- Temuan kunci: model default CHANGED ke gpt-6.2-sol (Codex OAuth); delegation glm-5.3-flash; advanced-delegation plugin ENABLED (backend=default); fallback 1 entry; MoA enabled; gateway running
- 6 permanent profiles design (aspri, supervisor, frontend, backend, tester, reviewer)
- N02 menunggu A1-lite

## 2026-12-01 — Architecture Pivot v0.3 (Native-First)

- Owner memutuskan pivot: organisasi AI Software House DI DALAM Hermes Agent, bukan aplikasi baru
- Prinsip: Configuration First, Native Features First, Skills First, Official Plugin Second, Custom Development Last, Cloud Ready
- P04–P18 SUPERSEDED (WSL2/Docker, custom Control Plane/Gateway/BudgetLedger/Mission Control/scheduler deferred)
- Roadmap baru N01–N09 (Native Configuration Audit → Optional Cloud Migration)
- Dokumen baru: docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.3.md, docs/NATIVE-CAPABILITY-MATRIX.md, docs/NATIVE-CONFIGURATION-PLAN.md
- State files diupdate: PROJECT-STATE, PROGRESS, DECISIONS (D19–D28), BLOCKERS (B-11/B-12 DEFERRED, B-13/B-14 new), NEXT-STEPS
- IMPLEMENTATION-PLAN.md: banner SUPERSEDED ditambahkan
- P01–P03 tetap PARTIAL (historical); evidence/ADR/review/remediation tetap sebagai referensi
- Keputusan baru: D19 (pivot), D20 (P04-P18 superseded), D21 (manual cost control), D22 (advanced-delegation candidate), D23 (GitHub candidate), D24 (Desktop Commander excluded), D25 (Business Web Hosting not runtime), D26 (N01-N09), D27 (P01-P03 PARTIAL), D28 (SOUL ≠ security)
- PLANNING ONLY: tidak ada eksekusi tanpa persetujuan Owner per fase

## 2026-12-01 — P03-R1 Remediation selesai

- R01: PROJECT-STATE updated to PARTIAL per independent review
- R02: ADR 003 revised — 3 kategori (observer/transform/execution); execution middleware DAPAT short-circuit (deny=0), exception=fail-open (1 send)
- R03: test runner fixed — TestResult aktual, exit nonzero, negative control terdeteksi
- R04: test environment protected — sanitized config + kanban schema fixture (tidak menyentuh live Hermes)
- R05: coverage matrix 16 skenario dipetakan (docs/adr/coverage-matrix-p03.md)
- R06: BudgetLedger regression evidence — 6 skenario (settlement>cap, duplicate, locked)
- R07: ADR 004/005 revised — protected QA gate binding SHA/reviewer identity
- R08: backup documentation corrected — native backup ADA, classification PRIVATE, scope disclaimer
- R09: decision register fixed — D14 deduplicated, D15-D18 added, status lifecycle
- P04 sandbox proposal: WSL2 vs VM vs remote — rekomendasi WSL2 (butuh A1)
- docs/reports/PHASE-0-REMEDIATION-REPORT.md, P04-SANDBOX-PROPOSAL.md
- Final: 12 JSON valid, secret scan clean, Hermes integrity terjaga

## 2026-12-01 — Independent Review selesai

- Reviewer: GPT-6.2 Astra
- Verdict: CONDITIONAL GO untuk P04
- docs/reports/PHASE-0-INDEPENDENT-REVIEW.md
- AGENTS.md berhasil ditulis (B-10 resolved)

## 2026-12-01 — Phase 0 (P01-P03) implementation

- P01 baseline, P02 backup+pilot, P03 spikes+ADRs
- Laporan implementer: docs/reports/PHASE-0-COMPLETION-REPORT.md (status PASS — riwayat)
- Status diperbaiki ke PARTIAL per independent review

## Approval state

A0: diberikan (P01-P03). A1: diberikan terbatas (P02-P03); P04 butuh A1 baru. A2-A6: belum.
