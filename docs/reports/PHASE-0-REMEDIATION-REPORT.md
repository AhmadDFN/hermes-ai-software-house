# Phase 0 Remediation Report (P03-R1)

- **Tanggal:** 2026-12-01
- **Implementer:** GLM-5.3 Flash
- **Reviewer:** GPT-6.2 Astra (independent review)
- **Scope:** Koreksi terbatas P03-R1 di repository project; tidak ada perubahan instalasi Hermes

## 1. Temuan reviewer yang ditangani

| ID | Temuan reviewer | Status remediation | Bukti |
|---|---|---|---|
| C1 | ADR 003 salah: native tidak punya execution wrapper | DONE | ADR 003 revisi: 3 kategori (observer/transform/execution); probe deny=0, exception=1 |
| H1 | BudgetLedger settlement > cap diterima | DONE | budget-ledger-regression.json: 6 skenario terdokumentasi sebagai known limitation |
| H2 | Test runner false PASS | DONE | run_all.py: TestResult aktual, exit nonzero, negative control terdeteksi |
| H3 | Protected QA gate tidak terikat SHA/reviewer | DONE | ADR 004/005 revisi: acceptance tests + binding SHA/test version/reviewer identity |
| H4 | Klaim "tidak ada hermes backup" salah | DONE | backup-manifest.json: native backup ADA; classification PRIVATE; scope disclaimer |
| Medium | Tes menyentuh config/DB aktif | DONE | test_native_contract.py: sanitized config + kanban schema fixture |
| Medium | .gitignore menyembunyikan evidence manifest | DONE | .gitignore: exception untuk docs/evidence/backup-manifest.json |
| Medium | P04 menggeser ke profiles/ledger | DONE | P04-SANDBOX-PROPOSAL.md: isolasi/kapasitas, bukan profiles |
| Low | Duplikasi D14 | DONE | DECISIONS.md: D14 = ratifikasi teknis (DEFERRED); D15-D18 ditambahkan |

## 2. File yang diubah

**Persistent state:** PROJECT-STATE.md, PROGRESS.md, DECISIONS.md, BLOCKERS.md, TEST-RESULTS.md, NEXT-STEPS.md, CHANGELOG.md

**ADR:** 003-gateway.md (revisi penuh), 004-kanban.md (revisi penuh), 005-review.md (revisi penuh)

**Evidence:** backup-manifest.json (corrected), coverage-matrix-p03.md (new)

**Test harness:** run_all.py (R03 fix), test_native_contract.py (R04 fix), budget_regression.py (R06 new)

**Fixtures:** sanitized-config.json (new), kanban-schema-fixture.json (new)

**Evidence results:** mock-test-results.json (updated), budget-ledger-regression.json (new)

**Reports:** PHASE-0-INDEPENDENT-REVIEW.md (from review session), P04-SANDBOX-PROPOSAL.md (new), PHASE-0-REMEDIATION-REPORT.md (this file)

## 3. Pengujian dan hasil aktual

### Normal tests (R03 fix)
- Tests run: 7, passed: 7, failures: 0, errors: 0, skipped: 0, was_successful: True
- Exit code: 0

### Negative control (R03 evidence)
- Tests run: 1, failures: 1 (intentional), was_successful: False, detected: True

### BudgetLedger regression (R06)
- cap_1.00_reserve_0.15: MATCH (reserved=true)
- settlement_1.20_exceeds_cap_1.00: KNOWN_LIMITATION (settled 1.2 > cap 1.0)
- duplicate_reservation: ACCEPTED_BUG (PRIMARY KEY violated, uncaught)
- unknown_request_id_settle: SILENTLY_IGNORED
- duplicate_settlement_different_amount: KNOWN_LIMITATION (second settle ignored)
- database_locked: OperationalError (not handled gracefully)

## 4. Negative control evidence

`pilot/docs/mock-test-results.json` section `negative_control`:
- `tests_run`: 1
- `failures`: 1
- `was_successful`: false
- `detected`: true

Negative control membuktikan runner mendeteksi kegagalan dan tidak menghasilkan false PASS.

## 5. Temuan yang belum terselesaikan

| Temuan | Status | Aksi |
|---|---|---|
| BudgetLedger hard cap tidak ditegakkan | KNOWN_LIMITATION | Target P06: atomic multi-scope, fixed-point, idempotency, fail-closed transport |
| Execution middleware coverage auxiliary/App-Server | UNVERIFIED | Target P05/P06: trace per-physical-attempt |
| Native QA gate binding SHA/reviewer | UNVERIFIED | Target P10: acceptance tests pada board pilot disposable |
| Approvals.mode runtime verification | OPEN (B-01) | Target P04 |
| Fallback_providers configuration | BLOCKED (B-03) | Butuh A2/A3 |
| Superpowers pin | OPEN (B-02) | Butuh persetujuan plugin state |

## 6. Acceptance criteria yang dipindahkan

| AC | Pindah ke | Alasan |
|---|---|---|
| Hard budget enforcement | P06 | Memerlukan Control Plane + transport boundary |
| Execution middleware coverage | P05/P06 | Memerlukan control service + gateway |
| Protected QA gate | P10 | Memerlukan Kanban pilot board |
| OAuth adapter contract | P07 | Butuh A2/A3 |
| Sandbox isolation | P04 | Butuh A1 |
| Role profiles pilot | P04 (setelah sandbox) | Memerlukan sandbox aman |

## 7. Integrity instalasi Hermes asli

- Git status: clean (porcelain kosong)
- Commit: a428f5344f777ccafe389c79d5b09384abef1437
- Kanban tasks: 0 (terjaga)
- Tidak ada config/source/plugin/service berubah
- Tidak ada install/restart/credential access/API request

## 8. Independent review handoff

Independent review oleh GPT-6.2 Astra tersimpan di `docs/reports/PHASE-0-INDEPENDENT-REVIEW.md`. Verdict: CONDITIONAL GO untuk P04 setelah syarat masuk terpenuhi. Remediation P03-R1 menangani semua temuan Critical/High/Medium/Low yang dapat dikoreksi dalam scope terbatas.

Temuan yang tidak dapat dikoreksi dalam scope P03-R1 (hard cap, execution middleware coverage, QA gate binding) dipindahkan ke work package target dengan acceptance criteria yang terdokumentasi.

## 9. Keputusan yang diperlukan dari Owner

1. **A1 untuk P04:** Persetujuan instalasi WSL2 (reboot required) + network/mount policy configuration
2. **A2/A3:** Identifikasi paket token Owner + kontrak tamsroute (untuk fallback dan provider routing)
3. **D12:** Pin superpowers revision (perubahan plugin state)
4. **D14:** Ratifikasi teknis ADR 003-005 (setelah bukti verifikasi P04-P10 tersedia)

## P06 acceptance spec (target)

- Atomic multi-scope reservation (global/project/task/attempt dalam satu transaksi)
- Fixed-point currency (bukan REAL)
- Idempotency: duplicate reservation/settle ditangani graceful
- Account dan route identity (bukan hanya scope string)
- Per-physical-attempt authorization (single-use grant)
- Conservative usage reconciliation (actual > reserved → alert, tetap catat aktual)
- Unknown usage handling (timeout/ambiguous → hold, tidak release)
- Crash recovery (reservasi tersangkut tidak bocor)
- Fail-closed transport enforcement (deny-by-default)
- Separate subscription quota dan cash budget
- Actual settlement mencatat biaya aktual; jangan menolak pencatatan agar ledger terlihat di bawah cap
- Jangan menjanjikan hard cap yang tidak dapat ditegakkan upstream
