# TEST-RESULTS

## P01 — Baseline Manifest

| Test | Scope | Status | Bukti |
|------|-------|--------|-------|
| hermes --version | CLI runtime | PASS | RUNTIME_VERIFIED: v0.23.5 (2026.9.24), local a428f5344f77 |
| git status Hermes source | Integritas source | PASS | Clean (tidak ada modifikasi lokal) |
| config.yaml non-secret keys | Config effective | PASS | provider=custom, default=glm-5.2, review_dispatch=true |
| config_defaults.py defaults | Default values | PASS | 18 effective values terbaca (auto_decompose, dll.) |
| kanban.db schema | Database | PASS | 8 tables, 0 tasks, schema terverifikasi |
| plugin inventory | rtk-rewrite, superpowers | PASS | version, SHA, pinned status, hooks |
| provider plugins count | Adapter tersedia | PASS | 38 adapter di plugins/model-providers |
| WSL / Docker / LiteLLM | Dependensi optional | PASS | Semua tidak ditemukan (dokumentasi) |

## P02 — Backup & Restore

| Test | Scope | Status | Bukti |
|------|-------|--------|-------|
| SQLite online backup 4 DB | Backup konsisten | PASS | docs/evidence/backup-manifest.json (PRIVATE) |
| PRAGMA integrity_check (restore copy) | Restore integrity | PASS | ok untuk state/kanban/projects/cron-executions |
| SHA-256 backup vs restore | Hash match | PASS | docs/evidence/restore-verification.json |
| File copies (skills 753, plugins 321, memories 4) | Count match manifest | PASS | restore-verification.json |

## P03 — Mock Contract Tests (R03 fix: TestResult aktual + negative control)

| Test | Scope | Status | Bukti |
|------|-------|--------|-------|
| network_loopback_only | Semua base_url fixture = 127.0.0.1 | PASS | mock-test-results.json |
| no_real_credentials | Hanya MOCK_KEY_* dummy | PASS | mock-test-results.json |
| mock_endpoint_serves | Mock provider chat completions | PASS | mock-test-results.json |
| budget_atomic_reservation_concurrent | 8 workers x 50, cap enforced, 0 error | PASS | mock-test-results.json |
| budget_cap_enforced | 6/10 reserved (0.9 <= 1.0; ke-7 > cap) | PASS | mock-test-results.json |
| policy_blocks_before_send | BLOCKED_PRE_SEND terbukti sebelum kirim | PASS | mock-test-results.json |
| native_contract_source_inspection | R04 fix: sanitized config + kanban fixture | PASS | mock-test-results.json |
| negative_control | Intentional failure detected | PASS(detected) | mock-test-results.json (1 failure, was_successful=False, detected=True) |

## P03-R1 — BudgetLedger Regression (R06)

| Skenario | Status | Bukti |
|---|---|---|
| cap_1.00_reserve_0.15 | MATCH | budget-ledger-regression.json |
| settlement_1.20_exceeds_cap_1.00 | KNOWN_LIMITATION | budget-ledger-regression.json |
| duplicate_reservation | ACCEPTED_BUG | budget-ledger-regression.json |
| unknown_request_id_settle | SILENTLY_IGNORED | budget-ledger-regression.json |
| duplicate_settlement_different_amount | KNOWN_LIMITATION | budget-ledger-regression.json |
| database_locked | OperationalError | budget-ledger-regression.json |

## Final Verification P03-R1

- Semua JSON valid (12 file) | Secret scan: clean | Hermes git status: clean | kanban 0 tasks | Exit code 0
- Test runner: TestResult aktual, exit nonzero jika gagal, negative control terdeteksi

## Belum dijalankan / BLOCKED

- Live Kanban dispatch: NOT RUN (berisiko mengubah instalasi aktif)
- OAuth entitlement: BLOCKED (A2/A3)
- Fallback --live: BLOCKED (API berbayar)
- Runtime approval mode: OPEN (B-01)
- Coverage 16 skenario: lihat docs/adr/coverage-matrix-p03.md (6 PARTIAL/NOT RUN, 10 NOT RUN)
