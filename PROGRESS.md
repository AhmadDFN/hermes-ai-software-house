# PROGRESS

## P01 — Baseline Manifest (PARTIAL — per independent review)

| AC | Kriteria | Status | Bukti |
|----|----------|--------|-------|
| AC-P01-1 | Baseline manifest reproducible | PASS | docs/evidence/baseline.json |
| AC-P01-2 | Effective config values | PARTIAL | DEFAULT vs EFFECTIVE belum sepenuhnya diverifikasi |
| AC-P01-3 | Plugin inventory | PASS | docs/evidence/plugins.json |
| AC-P01-4 | Source file inventory | PASS | docs/evidence/source-files.json |
| AC-P01-5 | Tidak ada secret dicetak | PASS | baseline.json |
| AC-P01-6 | Instalasi Hermes tidak berubah | PASS | git status clean |
| AC-P01-7 | ADR baseline | PASS | docs/adr/001-baseline.md |
| AC-P01-8 | Runtime vs source tag | PARTIAL | CLI identity bukan bukti payload proses |

## P02 — Backup & Pilot (PARTIAL — per independent review)

| AC | Kriteria | Status | Bukti |
|----|----------|--------|-------|
| Backup konsisten (SQLite online backup, 4 DB) | PASS | docs/evidence/backup-manifest.json (PRIVATE) |
| Restore verification | PASS | docs/evidence/restore-verification.json |
| Tidak ada secret dalam repo | PASS | exclusions terdokumentasi |
| Pilot env | PASS | docs/evidence/pilot-environment.json |
| .gitignore | PASS (R08 fix: evidence manifest unhidden) | .gitignore |
| Tidak ada perubahan instalasi | PASS | — |
| Backup scope disclaimer | PARTIAL | Per DB, bukan cross-DB; full recovery belum dibuktui; PRIVATE |

## P03 — Native Integration Spikes & ADRs (PARTIAL — per independent review + P03-R1 remediation)

- ADR 003 revised (R02): execution middleware DAPAT short-circuit; exception=fail-open; coverage tidak universal
- ADR 004/005 revised (R07): protected QA gate binding SHA/reviewer identity
- Test runner fixed (R03): TestResult aktual, negative control terdeteksi
- Test environment protected (R04): sanitized config + kanban fixture
- Coverage matrix (R05): 16 skenario dipetakan
- BudgetLedger regression (R06): 6 skenario known limitation
- 7/7 normal tests PASS + negative control detected

## P03-R1 Remediation (SELESAI)

- docs/reports/PHASE-0-REMEDIATION-REPORT.md
- docs/reports/P04-SANDBOX-PROPOSAL.md
- Hermes integrity terjaga: git clean, kanban 0 tasks

## P04–P18 — SUPERSEDED

Roadmap P04–P18 telah superseded oleh Architecture Pivot v0.3 (Native-First). Lihat docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.3.md dan docs/NATIVE-CONFIGURATION-PLAN.md (N01–N09). P04 sandbox proposal (docs/reports/P04-SANDBOX-PROPOSAL.md) tetap sebagai referensi historis.

## Status keseluruhan

Phase 0 (P01-P03) PARTIAL (historical). N01 audit selesai. N02 profiles dibuat (6 profiles, CONFIGURED-AUTH PENDING). N03 organization policy v0.4 selesai (RV15-RV19, SOUL.md refined, documentation drift fixed). N04 skills + native project management selesai (RV20-RV25, 4 custom skills, native project verification, session capability mapped). N05-N06 menunggu persetujuan.
