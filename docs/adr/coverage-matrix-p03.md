# P03 Mock Test Coverage Matrix (P03-R1 revised)

Status: PASS / FAIL / PARTIAL / BLOCKED / NOT RUN
Type: SI = source inspection, UT = unit test, MC = mock contract test, RI = real integration

| # | Skenario | Type | Status | Bukti / Yang Masih Kurang |
|---|---|---|---|---|
| 1 | Model override per task | SI | NOT RUN | Kolom tasks.model_override ada di schema fixture; tidak dispatch kartu dengan override |
| 2 | Role profile dispatch | SI | NOT RUN | Fixture assignee ada; tidak ada pemilihan profile oleh dispatcher |
| 3 | Task dependency | SI | NOT RUN | task_links + _parents_satisfied di source; DAG sintetis tidak dieksekusi |
| 4 | Review dispatch | SI | NOT RUN | review_dispatch flag di config fixture; tidak ada transisi worker→reviewer |
| 5 | Lifecycle event | SI | NOT RUN | task_events table ada; tidak ada event tertangkap setelah transisi |
| 6 | Claim & execution lease | SI | NOT RUN | Kolom claim_lock/claim_expires ada di fixture; owner/expiry/reclaim tidak diuji |
| 7 | Primary LLM interception | SI+MC | PARTIAL | Probe execution middleware asli: deny=0 send, exception=1 send (fail-open). Bukan panggilan penuh agent loop |
| 8 | Streaming interception | SI | NOT RUN | Branch source terlihat (auxiliary_client.py:6918-6940); mock mengirim JSON tunggal, bukan SSE/cancel |
| 9 | Retry interception | SI | NOT RUN | Loop source ada; tidak ada dua attempt bertanda dan dihitung |
| 10 | Fallback interception | SI | NOT RUN | Route fixture bukan fault injection; tidak ada bukti guard pada provider kedua |
| 11 | Auxiliary interception | SI | NOT RUN | Source sync/async berbeda (auxiliary_client.py:2614-2687); tidak ada trace attempt mock aux |
| 12 | OAuth adapter contract | SI | NOT RUN | Responses vs App-Server dianalisis statis; integrasi entitlement/billing nyata BLOCKED oleh A2 |
| 13 | Correlation ID | SI | NOT RUN | api_request_id argumen ada di hook; tidak ada bukti ID terikat ke network attempt dan ledger |
| 14 | Policy memblokir sebelum send | MC | PARTIAL | Mock HTTP terpisah: 1 dikirim, 2 ditolak; probe wrapper dapat short-circuit. Tidak meliputi aplikasi nyata, ledger, kegagalan guard, semua route |
| 15 | Duplicate event/dispatch | UT | NOT RUN | Primary key budget bukan deduplikasi event/claim; tidak ada replay dispatcher |
| 16 | Protected review & downstream | SI | NOT RUN | Parent-check statis ada; tidak ada uji penolakan identitas yang salah dan downstream tertahan |

## Test yang berjalan (R03 fix)

| Test | Type | Status | Bukti |
|---|---|---|---|
| network_loopback_only | MC | PASS | mock-test-results.json (4 provider all 127.0.0.1) |
| no_real_credentials | MC | PASS | mock-test-results.json (MOCK_KEY_* only) |
| mock_endpoint_serves | MC | PASS | mock-test-results.json (model + usage returned) |
| budget_atomic_reservation_concurrent | UT | PASS | mock-test-results.json (6 reserved, 394 blocked, 0 errors) |
| budget_cap_enforced | UT | PASS | mock-test-results.json (6/10 reserved) |
| policy_blocks_before_send | MC | PASS | mock-test-results.json (2 blocked pre-send, 1 sent) |
| native_contract_source_inspection | SI | PASS | mock-test-results.json (7 assertions via fixture sintetis) |
| negative_control | UT | PASS(detected) | mock-test-results.json (1 intentional failure detected, was_successful=False) |

## BudgetLedger regression (R06)

| Skenario | Status | Bukti |
|---|---|---|
| cap_1.00_reserve_0.15 | MATCH | budget-ledger-regression.json (reserved=true) |
| settlement_1.20_exceeds_cap_1.00 | KNOWN_LIMITATION | budget-ledger-regression.json (settled 1.2 > cap 1.0) |
| duplicate_reservation | ACCEPTED_BUG | budget-ledger-regression.json (PRIMARY KEY violated, uncaught) |
| unknown_request_id_settle | SILENTLY_IGNORED | budget-ledger-regression.json (no error) |
| duplicate_settlement_different_amount | KNOWN_LIMITATION | budget-ledger-regression.json (second settle ignored) |
| database_locked | OperationalError | budget-ledger-regression.json (not handled gracefully) |

## Skenario yang dipindahkan ke P04-P06

- Skenario 1-6, 16: P10 (Kanban pilot + protected QA)
- Skenario 7-14 (runtime): P05 (Control service) + P06 (Gateway + budget guard)
- Skenario 12 OAuth: P07 (Provider registry, butuh A2)
- Skenario 15: P05 (Control service, duplicate prevention)
