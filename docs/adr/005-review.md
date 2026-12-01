# ADR 005 — Quality Gate & Review Pattern

- **Status:** DRAFT — Owner-approved design direction (D11), belum diratifikasi teknis
- **Tanggal:** 2026-12-01 (revisi P03-R1: 2026-12-01)
- **Work package:** P03 + P03-R1 remediation
- **Bukti:** Kanban completion_contract, `request-review`/`request-changes` subcommand, `kanban_db.py:2640-2690,3259-3309`

## Konteks

Pilih antara downstream QA card dan same-card review. Prinsip: developer tidak boleh meloloskan hasil sendiri; tidak ada duplikasi workflow. Independent review mengkonfirmasi downstream QA dapat diterima secara prinsip, tetapi native workflow perlu perlindungan tambahan.

## Temuan reviewer

1. `complete_task` dapat menutup kartu dari `ready` tanpa melalui `review` -> developer bisa menyelesaikan tanpa QA gate
2. `request_review` dapat mengganti assignee pada kartu yang sama -> same-card review tidak menjamin independensi
3. Completion contract native ada tetapi tidak otomatis terikat SHA/test version/reviewer identity

## Keputusan

**Default: downstream QA card (D11 — Owner-approved design direction).**

| Aspek | Keputusan |
|---|---|
| Final approval | Reviewer (independent, profile != developer pada task yang sama) |
| Review workflow | Kanban native: `request-review` -> `request-changes` / approve |
| Developer done | Hanya membuka QA card; bukan final completion |
| Downstream consumer/merge | Menunggu protected QA card `done` |
| Completion contract | Diisi reviewer; terikat commit SHA + versi pengujian + reviewer identity |
| Two schedulers | DILARANG (satu dispatcher Kanban) |
| Two review workflows | DILARANG (satu alur review per task) |
| Retry loop tidak terkendali | DILARANG (max_retries + failure_limit native) |
| Fallback berbayar tanpa budget | DILARANG (Control Plane approval) |
| Self-approval | DILARANG (reviewer profile != developer profile) |

Same-card review diizinkan sebagai alternatif hanya jika bukti P10 menunjukkan lebih aman dan mudah ditegakkan, dengan revisi ADR.

## Acceptance tests yang diperlukan (P10+)

- Test: developer `complete_task` dari `running` -> status menjadi `review` (atau membuka QA card), bukan `done`
- Test: reviewer profile != developer profile pada task yang sama -> self-approval ditolak
- Test: completion_contract field terikat SHA + test version + reviewer identity
- Test: downstream dependency tidak promote sampai QA card `done`
- Test: `request-changes` mengembalikan ke developer, bukan ke reviewer

## Yang belum diverifikasi

- Native behavior `complete_task` dari `ready` tanpa `force` — perlu uji pada board pilot disposable
- Apakah profile assignment dapat dicegah agar reviewer != developer secara native atau perlu gate custom
- Binding SHA/test version/reviewer ke completion_contract — perlu adapter custom atau kontrak Kanban extended

## Keputusan yang masih terbuka

- Apakah gate QA diimplementasikan via profile assignment policy (native) atau via Control Plane custom — keputusan saat P10.
- Apakah same-card review diizinkan untuk task non-kritis — keputusan saat P10.
