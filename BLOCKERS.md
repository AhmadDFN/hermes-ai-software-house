# BLOCKERS

| ID | Blocker | Severity | Tanggal | Status | Aksi yang diperlukan |
|----|---------|----------|---------|--------|----------------------|
| B-01 | approvals.mode belum diverifikasi runtime (PARTIAL) | Menengah | 2026-12-01 | OPEN | Verifikasi di P04 |
| B-02 | superpowers tidak pinned (drift risk) | Menengah | 2026-12-01 | OPEN | Pin revision sebelum pilot (D12) |
| B-03 | Default profile punya fallback chain (1 entry); per-profile fallback belum dikonfigurasi; paid fallback butuh A2/A3 | Tinggi | 2026-12-01 | PARTIAL | N01: default fallback verified; per-profile = N05/N07 |
| B-04 | max_in_progress belum diset eksplisit di profile pilot | Tinggi | 2026-12-01 | OPEN | Set di N06 |
| B-05 | auto_decompose=false VERIFIED pada 6 profile baru (N02); default profile masih true | Menengah | 2026-12-01 | PARTIAL | N02 config set verified; default untouched |
| B-06 | auto_subscribe_on_create=false VERIFIED pada 6 profile baru (N02); default profile masih true | Rendah | 2026-12-01 | PARTIAL | N02 config set verified; default untouched |
| B-07 | PyYAML tidak tersedia di Python bundled Hermes | Rendah | 2026-12-01 | OPEN | Jangan bergantung; instalasi butuh persetujuan |
| B-08 | Paket token Owner belum teridentifikasi | Tinggi | 2026-12-01 | OPEN | Owner memberikan info (A2) |
| B-09 | Runtime python/system & node/system tidak dapat diverifikasi | Rendah | 2026-12-01 | OPEN | Catat sebagai PARTIAL |
| B-10 | AGENTS.md write diblokir approval prompt timeout | Tinggi | 2026-12-01 | RESOLVED | AGENTS.md berhasil ditulis pada sesi review |
| B-11 | Sandbox isolation (WSL2/Docker) belum tersedia | Menengah | 2026-12-01 | DEFERRED | Pivot v0.3: supervised-only sampai isolasi tersedia; P04 sandbox proposal sebagai referensi |
| B-12 | BudgetLedger hard cap tidak ditegakkan native | Tinggi | 2026-12-01 | DEFERRED | Pivot v0.3: manual oversight + provider limits; custom ledger deferred |
| B-13 | Plugin advanced-delegation ENABLED; backend=default; runtime model_map/profile_routes belum diverifikasi | Menengah | 2026-12-01 | PARTIAL | N05 evaluasi |
| B-14 | CLI profile creation VERIFIED (N02); GUI profile creation masih UNKNOWN | Rendah | 2026-12-01 | PARTIAL | Dashboard GUI test di N04/N05 |
| B-15 | No native programmatic session creation (LIMITED) | Menengah | 2026-12-01 | LIMITED | N04: sessions implicit via chat; use rename for labeling |
| B-16 | Project-Kanban board link not configured | Menengah | 2026-12-01 | OPEN | N06 target |
| B-17 | MoA default still enabled; auxiliary reasoning=high may not be efficient | Rendah | 2026-12-01 | OPEN | N08 optimization |
| B-18 | Profile-specific fallback not verified | Menengah | 2026-12-01 | OPEN | N05/N07 |
| B-19 | Credential inheritance between profiles not tested | Menengah | 2026-12-01 | OPEN | N05/N07 |
| B-20 | Hostinger MCP in default profile; should not inherit to workers | Menengah | 2026-12-01 | OPEN | N06/N07 |
