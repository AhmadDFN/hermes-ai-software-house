# BLOCKERS

| ID | Blocker | Severity | Tanggal | Status | Aksi yang diperlukan |
|----|---------|----------|---------|--------|----------------------|
| B-01 | approvals.mode belum diverifikasi runtime (PARTIAL) | Menengah | 2026-12-01 | OPEN | Verifikasi di P04 |
| B-02 | superpowers tidak pinned (drift risk) | Menengah | 2026-12-01 | OPEN | Pin revision sebelum pilot (D12) |
| B-03 | Tidak ada fallback_providers dikonfigurasi | Tinggi | 2026-12-01 | OPEN | Konfigurasi setelah approval A2/A3 (D08) |
| B-04 | max_in_progress=None → tidak ada cap concurrent task di Windows | Tinggi | 2026-12-01 | OPEN | Set eksplisit di profile pilot (P04) |
| B-05 | kanban.auto_decompose=True → risiko pemborosan token | Menengah | 2026-12-01 | OPEN | Nonaktifkan di profile pilot |
| B-06 | kanban.auto_subscribe_on_create=True → risiko wakeup tidak perlu | Rendah | 2026-12-01 | OPEN | Nonaktifkan di profile pilot |
| B-07 | PyYAML tidak tersedia di Python bundled Hermes | Rendah | 2026-12-01 | OPEN | Jangan bergantung; instalasi butuh persetujuan |
| B-08 | Paket token Owner belum teridentifikasi | Tinggi | 2026-12-01 | OPEN | Owner memberikan info (A2) |
| B-09 | Runtime python/system & node/system tidak dapat diverifikasi | Rendah | 2026-12-01 | OPEN | Catat sebagai PARTIAL |
| B-10 | AGENTS.md write diblokir approval prompt timeout | Tinggi | 2026-12-01 | RESOLVED | AGENTS.md berhasil ditulis pada sesi review |
| B-11 | Budget enforcement untuk direct HTTP egress butuh sandbox isolation | Menengah | 2026-12-01 | BLOCKED | Approval terpisah (A1); P04 sandbox proposal siap |
| B-12 | BudgetLedger hard cap tidak ditegakkan (settlement > cap diterima) | Tinggi | 2026-12-01 | KNOWN_LIMITATION | Target P06: atomic multi-scope, fixed-point, fail-closed transport |
