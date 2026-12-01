# Native vs Custom Development Matrix (P03)

| Kebutuhan Arsitektur | Native Hermes | Custom Development | Keputusan |
|---|---|---|---|
| Task lifecycle & DAG | YA (Kanban) | — | Native |
| Claim/lease/heartbeat | YA | — | Native |
| Per-task model routing | YA (model_override) | — | Native |
| Review workflow | YA | — | Native |
| Credential rotation same-provider | YA (pools) | — | Native (belum dikonfigurasi) |
| Fallback chain | YA (fallback_providers) | — | Native (belum dikonfigurasi; butuh A2/A3) |
| Compression | YA | — | Native |
| Git worktree isolation | YA | — | Native |
| Profiles per role | YA | — | Native (belum dibuat) |
| Dashboard | YA | Route/Quota/Finance panel → extension | Native + extension |
| **Budget hard cap + atomic reservation** | TIDAK (warning-only) | **YA — BudgetLedger SQLite (prototipe teruji)** | CUSTOM |
| **Quota scope ledger** | TIDAK | **YA (satu ledger dengan budget)** | CUSTOM |
| **Policy engine pre-request block** | TIDAK (hooks fail-open) | **YA — program deterministik (teruji)** | CUSTOM |
| **Approval binding (nonce, scope, expiry)** | TIDAK | YA | CUSTOM |
| **Event/cost store terstruktur** | TIDAK (task_events hanya kanban) | YA | CUSTOM |
| **Escalation policy Junior→Senior→Pro** | TIDAK (failure_limit native sebagai input) | YA (policy di Control Plane) | CUSTOM |
| **Secret broker lintas worker** | Partial (egress iron-proxy) | YA (broker layer) | CUSTOM + native |
| **Subscription-aware routing** | TIDAK | YA | CUSTOM |
| **Kill switch dispatch + request** | Partial (dispatcher stop + cron deny) | YA (ledger gate) | CUSTOM + native |

Prinsip: custom HANYA untuk yang native tidak punya; semua custom = program deterministik stdlib (tanpa dependency baru).
