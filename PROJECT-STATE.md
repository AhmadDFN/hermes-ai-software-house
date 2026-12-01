# PROJECT-STATE

| Field | Nilai |
|-------|-------|
| Project | Hermes AI Software House |
| Fase | Architecture Pivot v0.3 (Native-First) — PLANNING ONLY |
| Roadmap aktif | N01–N09 (lihat docs/NATIVE-CONFIGURATION-PLAN.md) |
| Roadmap lama | P04–P18 SUPERSEDED; P01–P03 PARTIAL (historical) |
| Work package aktif | — (menunggu persetujuan Owner untuk mulai N01) |
| Hermes baseline | v0.23.5, commit a428f5344f777ccafe389c79d5b09384abef1437 |
| Default model | glm-5.2 |
| Provider | custom (tamsroute) |
| Pilot repo | D:\dany-hermes-ai-house\pilot |
| Pilot venv | .venv Python 3.12 stdlib-only |
| Backup | C:\Users\ASUS\hermes-ai-house-backups\p02-20261201-120335\ (PRIVATE, terbatas) |
| ADR ditulis | docs/adr/001..005 + 2 matrix (003–005 DRAFT, belum diratifikasi teknis) |
| Status P01 | PARTIAL (historical) — inventory PASS, runtime/config efektif PARTIAL |
| Status P02 | PARTIAL (historical) — DB snapshot/restore PASS, backup terbatas PRIVATE |
| Status P03 | PARTIAL (historical) — mock tests diperbaiki; coverage 16 skenario dipetakan |
| Status P04–P18 | SUPERSEDED oleh Architecture Pivot v0.3 |
| Roadmap aktif | N01–N09 (Native-First) |
| Independent review | docs/reports/PHASE-0-INDEPENDENT-REVIEW.md (CONDITIONAL GO — tetap relevan sebagai batasan) |
| Remediation | docs/reports/PHASE-0-REMEDIATION-REPORT.md (historical) |
| Master Design | v0.3 (docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.3.md) — OWNER_APPROVED |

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
4. Tidak ada fallback_providers
5. approvals.mode belum diverifikasi runtime (PARTIAL)
6. superpowers tidak pinned (drift risk)
7. Native execution middleware dapat short-circuit tetapi exception behavior fail-open (C1 reviewer)
8. BudgetLedger reservasi bukan hard cap; settlement > cap diterima (H1 reviewer)
9. Test runner lama menghasilkan false PASS (H2 reviewer — diperbaiki di P03-R1)
10. Tes lama menyentuh config/DB aktif Hermes (R04 reviewer — diperbaiki di P03-R1)
11. Hermes native backup command ada; scope dapat mencakup credential (H4 reviewer)
