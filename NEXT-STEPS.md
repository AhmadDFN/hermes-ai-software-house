# NEXT-STEPS

## Architecture Pivot v0.3 — Roadmap N01–N09 (PLANNING ONLY)

Menunggu persetujuan Owner untuk mulai N01 (read-only audit). Tidak ada konfigurasi Hermes tanpa persetujuan per fase.

### N01 — Native Configuration Audit (SELESAI — 2026-12-01)

Laporan: docs/reports/N01-NATIVE-CONFIGURATION-AUDIT.md

Temuan kunci N01:
- Model default CHANGED: gpt-6.2-sol via Codex OAuth (was glm-5.2)
- Delegation: glm-5.3-flash/tamsroute, max_concurrent_children=1, backend=default
- Advanced Delegation: ENABLED sebagai plugin, backend=default (B-13 runtime UNKNOWN)
- Fallback: 1 entry (glm-5.2 tamsroute) — CHANGED vs P01 (was absent)
- Auxiliary: all glm-5.3-flash/tamsroute, reasoning_effort=high
- MoA: enabled, gpt-5.5 + deepseek-v4-pro
- Kanban: 0 tasks, default board, review_dispatch=true
- Profiles: 1 (default only)
- Gateway: running PID 20676, multiplex_profiles=true, profile_routes=[]
- Streaming: disabled
- Native Capability Matrix updated

### N03 (SELESAI — 2026-12-01)

- Master Design v0.4 ditulis (RV15-RV19, traceability matrix, organization policy)
- 6 SOUL.md di-refine (aspri: Adaptive Cost Intelligence + autonomous decision authority; supervisor: task classification + adaptive entry tier; frontend/backend/tester: structured handoff + escalation policy; reviewer: risk-adaptive + independent verification)
- Documentation drift fixed: AGENTS.md, PROJECT-STATE, PROGRESS, DECISIONS, BLOCKERS, NEXT-STEPS, CHANGELOG, NATIVE-CONFIGURATION-PLAN, NATIVE-CAPABILITY-MATRIX
- Default profile dan config.yaml tidak berubah
- B-03/B-05/B-06/B-13/B-14 status diselaraskan dengan evidence N02

### N04 (SELESAI — 2026-12-01)

- 4 custom skills dibuat: ai-house-project-management, cost-intelligence, escalation-handoff, quality-gate
- Skills ditempatkan di profiles/<name>/skills/ai-house/ (aspri: 4, supervisor: 4, tester/reviewer: 2 each, frontend/backend: 1 each)
- Native project tools verified (SOURCE): desktop_project list/create/switch; projects.db per-profile (7x, 0 projects)
- Session creation: LIMITED (no native programmatic create; implicit via chat; rename for labeling)
- RV20-RV25 tercatat (D37-D42)
- SOUL.md updated: aspri (project management), supervisor (project-scoped planning), specialists (skill references)
- Previous Tasks 10/12: R03+R04 completed in remediation session; session-scoped todo cannot be edited from current session
- docs/reports/N04-SKILLS-AND-PROJECT-MANAGEMENT.md

### N05-N06 (menunggu persetujuan)
- N05: Advanced Delegation evaluation (model_map/profile_routes dry-run)
- N06: Native Kanban workflow design (max_in_progress=2, board structure, project-board link)

### N07 (butuh Owner supervision + A2/A3)
- Controlled pilot project (synthetic, supervised)

### N08 (read + reports)
- Evaluation & optimization

### N09 (future, separate approval)
- Optional cloud migration

## Keputusan terbuka untuk Owner

1. Persetujuan mulai N01 (read-only)
2. A2/A3: identifikasi paket token Owner + kontrak tamsroute
3. D12: pin superpowers revision
4. D22: persetujuan plugin advanced-delegation (N05)
5. D23: GitHub integration (future)
6. Role permanen vs subagent decision (N02)

## Housekeeping

- Repo git belum ada commit pertama — commit setelah Owner persetujuan
- Backup P02 (PRIVATE) dipertahankan
- Semua evidence historis (P01–P03, ADR, review, remediation) tetap sebagai referensi
