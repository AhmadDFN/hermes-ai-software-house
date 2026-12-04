# PROJECT-STATE

| Field | Nilai |
|-------|-------|
| Project | Hermes AI Software House |
| Fase | Architecture v0.4 (Native-First + Organization Policy) |
| Roadmap aktif | N01-N09 (lihat docs/NATIVE-CONFIGURATION-PLAN.md) |
| Roadmap lama | P04-P18 SUPERSEDED; P01-P03 PARTIAL (historical) |
| Work package aktif | — (N07-B Targeted Recovery: standalone ASPRI NO-GO/NOT RUN; roster Desktop dan batas transport belum terbukti; board pilot tetap archived) |
| Hermes baseline | v0.23.5, commit a428f5344f777ccafe389c79d5b09384abef1437 |
| Default model | hermes-eco (CLI readback; Desktop Commander mencatat hermes-smart) |
| Provider primary | 9routers (ketujuh profile; diset manual oleh Owner via GUI, OFFLINE_VERIFIED via CLI tanpa runtime test) |
| Provider fallback | Default terpisah; org profiles N07: `aspri`=[`openai-codex/gpt-6-sol`], `supervisor`=[`9routers/hermes-max`,`openai-codex/gpt-6-sol`], `frontend`/`backend`=[`9routers/hermes-smart`,`openai-codex/gpt-6-sol`], `tester`=[`9routers/hermes-smart`], `reviewer`=`[]` (`FALLBACK_BLOCKED`); OFFLINE_VERIFIED, `RUNTIME_VERIFIED: NOT RUN` |
| Profiles aktif | 7 total (OFFLINE_VERIFIED): default (`9routers/hermes-eco`, DC: `hermes-smart`), aspri (`9routers/hermes-smart`), supervisor (`9routers/hermes-smart`), frontend/backend/tester (`9routers/hermes-eco`), reviewer (`9routers/hermes-independent-reviewer`) |
| Custom skills | 4: ai-house-project-management, cost-intelligence, escalation-handoff, quality-gate |
| Master Design | v0.4 (docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.4.md) — OWNER_APPROVED + RV20-RV25 (N04) |
| Pilot repo | D:\dany-hermes-ai-house\pilot |
| Pilot venv | .venv Python 3.12 stdlib-only |
| Backup | C:\Users\ASUS\hermes-ai-house-backups\p02-20261201-120335\ (PRIVATE, terbatas) |
| ADR ditulis | docs/adr/001..005 + 2 matrix (003–005 DRAFT, belum diratifikasi teknis) |
| Status P01 | PARTIAL (historical) — inventory PASS, runtime/config efektif PARTIAL |
| Status P02 | PARTIAL (historical) — DB snapshot/restore PASS, backup terbatas PRIVATE |
| Status P03 | PARTIAL (historical) — mock tests diperbaiki; coverage 16 skenario dipetakan |
| Status P04–P18 | SUPERSEDED oleh Architecture Pivot v0.3 |
| Independent review | docs/reports/PHASE-0-INDEPENDENT-REVIEW.md (CONDITIONAL GO — tetap relevan sebagai batasan) |
| Remediation | docs/reports/PHASE-0-REMEDIATION-REPORT.md (historical) |

## Evidence (Phase 0 — PARTIAL)

- P01: docs/evidence/baseline.json, plugins.json, source-files.json
- P02: docs/evidence/backup-manifest.json (PRIVATE scope), restore-verification.json, pilot-environment.json
- P03: pilot/docs/mock-test-results.json, docs/adr/003..005 + 2 matrix
- Laporan implementer: docs/reports/PHASE-0-COMPLETION-REPORT.md (status PASS — tetap dipertahankan sebagai riwayat)
- Independent review: docs/reports/PHASE-0-INDEPENDENT-REVIEW.md (status PARTIAL)
- Remediation: docs/reports/PHASE-0-REMEDIATION-REPORT.md

## Risiko teridentifikasi

1. Kanban max_in_progress = None → tidak ada cap concurrent task di Windows
2. kanban.auto_decompose = True → risiko pemborosan token
3. kanban.auto_subscribe_on_create = True → risiko wakeup tidak perlu
4. N01 mencatat fallback default glm-5.2 via custom:tamsroute; otorisasi berbayar dan fallback efektif per worker belum terbukti (B-18).
5. approvals.mode belum diverifikasi runtime (PARTIAL)
6. superpowers tidak pinned (drift risk)
7. Native execution middleware dapat short-circuit tetapi exception behavior fail-open (C1 reviewer)
8. BudgetLedger reservasi bukan hard cap; settlement > cap diterima (H1 reviewer)
9. Test runner lama menghasilkan false PASS (H2 reviewer — diperbaiki di P03-R1)
10. Tes lama menyentuh config/DB aktif Hermes (R04 reviewer — diperbaiki di P03-R1)
11. Hermes native backup command ada; scope dapat mencakup credential (H4 reviewer)
