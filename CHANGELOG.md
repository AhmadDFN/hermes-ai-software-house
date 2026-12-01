# CHANGELOG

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
