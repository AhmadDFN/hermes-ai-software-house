# ADR 004 — Kanban sebagai Sumber Kebenaran Task Lifecycle

- **Status:** DRAFT — Owner-approved design direction, belum diratifikasi teknis
- **Tanggal:** 2026-12-01 (revisi P03-R1: 2026-12-01)
- **Work package:** P03 + P03-R1 remediation
- **Bukti:** `hermes kanban --help`, schema `kanban.db` (8 tables), `config_defaults.py` kanban section, `kanban_db.py:2640-2690,3259-3309`

## Konteks

Desain asli mempertimbangkan custom scheduler kedua. Temuan P01 menunjukkan Kanban native sudah lengkap. Independent review mengkonfirmasi native DAG dan completion contract, tetapi menemukan bahwa `complete_task` tidak selalu mensyaratkan status `review` dan `request_review` dapat mengganti assignee pada kartu yang sama.

## Temuan Native (OBSERVED)

| Primitif | Lokasi | Status |
|---|---|---|
| Task lifecycle | tasks.status (triage->todo->ready->running->blocked->review->done->archived) | Native |
| Dependency DAG | task_links (parent_id, child_id); `_parents_satisfied` check | Native |
| Claim/lease | tasks.claim_lock + claim_expires + worker_pid + last_heartbeat_at | Native |
| Per-task model override | tasks.model_override + provider_override + reasoning_effort | Native |
| Completion contract | tasks.completion_contract | Native |
| Goal mode | tasks.goal_mode + goal_max_turns | Native |
| Failure tracking | tasks.consecutive_failures + last_failure_error + max_retries | Native |
| Event log | task_events (kind, payload) | Native |
| Idempotency | tasks.idempotency_key | Native |
| Notify/dedupe | kanban_notify_subs.last_event_id | Native |
| Dispatch | `hermes kanban dispatch/daemon` (1 dispatcher per profile, same db race) | Native |
| Run ownership | `complete_task` (kanban_db.py:2640-2690): `expected_run_id` proof atau `force=True` | Native |
| Parent check | `_parents_satisfied` sebelum complete/review | Native |

## Temuan reviewer yang mempengaruhi ADR

1. `complete_task` menerima `ready` dan `review` -> completion tidak selalu mensyaratkan review gate
2. `request_review` (kanban_db.py:3259-3309) dapat mengganti assignee pada kartu yang sama -> same-card review tidak menjamin reviewer independen
3. Satu dispatcher per board tidak dengan sendirinya membuat persetujuan independen

## Keputusan

1. **Kanban native = sumber kebenaran task lifecycle.** Satu dispatcher yang berwenang per board. Tidak ada custom scheduler kedua.
2. **Per-task model override native** digunakan untuk routing Junior->Senior->Professional.
3. **Konfigurasi pilot (profile):** `max_in_progress: 1-2`, `auto_decompose: false`, `auto_subscribe_on_create: false`.
4. Dispatch event-triggered (Supervisor) + Kanban native; tidak ada polling scheduler custom.
5. **Done pada kartu developer hanya membuka QA card, bukan final completion.** Downstream consumer dan merge menunggu protected QA card selesai.
6. **Reviewer tidak boleh menjadi implementer** yang meloloskan dirinya sendiri pada task yang sama. Profile assignment reviewer != profile assignment developer.
7. **Completion contract diisi oleh reviewer** setelah verifikasi otomatis + manual, terikat commit SHA + versi pengujian + reviewer identity.

## Acceptance tests yang diperlukan (P10+)

- Test: developer profile tidak dapat `complete_task` dari `review` status (hanya reviewer)
- Test: `request_review` mengganti assignee ke reviewer profile, bukan kembali ke developer
- Test: downstream task dengan dependency pada developer card TIDAK promote ke `ready` sampai QA card `done`
- Test: completion_contract terikat SHA + test version + reviewer identity
- Test: self-approval ditolak (reviewer profile != developer profile pada task yang sama)

## Keputusan yang masih terbuka

- Board structure (satu board vs per-role) — keputusan saat P04.
- Apakah same-card review diizinkan untuk task non-kritis — keputusan saat P10.
