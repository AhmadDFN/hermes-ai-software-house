# BLOCKERS

| ID | Blocker | Severity | Tanggal | Status | Aksi yang diperlukan |
|----|---------|----------|---------|--------|----------------------|
| B-01 | approvals.mode belum diverifikasi runtime (PARTIAL) | Menengah | 2026-12-01 | OPEN | Verifikasi di P04 |
| B-02 | superpowers tidak pinned (drift risk) | Menengah | 2026-12-01 | OPEN | Pin revision sebelum pilot (D12) |
| B-03 | Tidak ada fallback_providers dikonfigurasi | Tinggi | 2026-12-01 | OPEN | Konfigurasi setelah approval A2/A3 (D08) |
| B-04 | max_in_progress=None → tidak ada cap concurrent task di Windows | Tinggi | 2026-12-01 | OPEN | Set eksplisit di profile pilot (N06) |
| B-05 | kanban.auto_decompose=True → risiko pemborosan token | Menengah | 2026-12-01 | OPEN | Nonaktifkan di profile pilot (N06) |
| B-06 | kanban.auto_subscribe_on_create=True → risiko wakeup tidak perlu | Rendah | 2026-12-01 | OPEN | Nonaktifkan di profile pilot (N06) |
| B-07 | PyYAML tidak tersedia di Python bundled Hermes | Rendah | 2026-12-01 | OPEN | Jangan bergantung; instalasi butuh persetujuan |
| B-08 | Paket token Owner belum teridentifikasi | Tinggi | 2026-12-01 | OPEN | Owner memberikan info (A2) |
| B-09 | Runtime python/system & node/system tidak dapat diverifikasi | Rendah | 2026-12-01 | OPEN | Catat sebagai PARTIAL |
| B-10 | AGENTS.md write diblokir approval prompt timeout | Tinggi | 2026-12-01 | RESOLVED | AGENTS.md berhasil ditulis pada sesi review |
| B-11 | Sandbox isolation (WSL2/Docker) belum tersedia | Menengah | 2026-12-01 | DEFERRED | Pivot v0.3: supervised-only sampai isolasi tersedia; P04 sandbox proposal sebagai referensi |
| B-12 | BudgetLedger hard cap tidak ditegakkan native | Tinggi | 2026-12-01 | DEFERRED | Pivot v0.3: manual oversight + provider limits; custom ledger deferred |
| B-13 | Advanced Delegation activation status UNKNOWN | Menengah | 2026-12-01 | OPEN | Skill visible di catalog; plugin install status UNKNOWN; N05 evaluasi |
| B-14 | Profile creation via dashboard GUI belum diverifikasi | Rendah | 2026-12-01 | OPEN | Verifikasi di N01 |
