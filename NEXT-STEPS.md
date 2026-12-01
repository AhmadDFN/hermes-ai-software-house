# NEXT-STEPS

## Roadmap native N01–N09 — Master Design v0.4

N07-B Targeted Recovery: standalone ASPRI NO-GO/NOT RUN. Guard delegation dan board archived dipertahankan. Lihat bagian Targeted Recovery di `docs/reports/N07-B-MINIMUM-RUNTIME-VALIDATION.md`.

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
- N04 hanya memeriksa CLI; N05 menemukan native session.create dan POST /api/sessions. Otomasi dari chat ASPRI tetap LIMITED.
- RV20-RV25 tercatat (D37-D42)
- SOUL.md updated: aspri (project management), supervisor (project-scoped planning), specialists (skill references)
- Previous Tasks 10/12: R03+R04 completed in remediation session; session-scoped todo cannot be edited from current session
- docs/reports/N04-SKILLS-AND-PROJECT-MANAGEMENT.md

### Setelah N05 (evaluasi selesai; runtime NOT RUN)
- Tinjau docs/reports/N05-ADVANCED-DELEGATION-EVALUATION.md dan draft enam profile. Aktivasi memerlukan persetujuan terpisah.
- N06: SELESAI — config keenam profile, board ai-house-pilot, delegation profile_routes ASPRI, MoA off, MCP disabled, kanban pilot

### N07 — Standalone ASPRI (langkah 1 dari 6, NO-GO)
- Buktikan roster minimum sesi Desktop baru dan batas route utama/auxiliary/fallback/retry secara offline. Setelah itu minta izin sesi/smoke terpisah, konfirmasi kuota Codex, extra usage off, dan supervisi Owner.
- Jangan membuka guard, board, atau Main Office. Verifikasi child dan dispatcher ditunda ke langkah terkait; blocker tetap terbuka. Penguatan `AGENTS.md` menunggu approval native; penyebab drift config default tetap UNKNOWN.

### N08 (read + reports)
- Evaluation & optimization

### N09 (future, separate approval)
- Optional cloud migration

## Keputusan terbuka untuk Owner

1. Owner menilai temuan lokal bahwa N07-A ikut commit/push di luar otorisasi yang tercatat; jangan ubah history atau hubungi remote tanpa izin baru.
2. A2/A3: identifikasi paket token Owner + kontrak tamsroute
3. D12: pin superpowers revision
4. D22: putuskan aktivasi backend pilot setelah pembatasan akses terbukti; bukan instalasi plugin.
5. D23: GitHub integration (future)
6. Konfirmasi batas Codex subscription-only setelah kontrol teknis N07-B terbukti; tamsroute tidak termasuk smoke ini.

## Housekeeping

- Commit/push tidak termasuk otorisasi N05.
- Backup P02 (PRIVATE) dipertahankan
- Semua evidence historis (P01–P03, ADR, review, remediation) tetap sebagai referensi
