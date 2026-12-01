# BLOCKERS

| ID | Blocker | Severity | Tanggal | Status | Aksi yang diperlukan |
|----|---------|----------|---------|--------|----------------------|
| B-01 | approvals.mode belum diverifikasi runtime (PARTIAL) | Menengah | 2026-12-01 | OPEN | Verifikasi di P04 |
| B-02 | superpowers tidak pinned (drift risk) | Menengah | 2026-12-01 | OPEN | Pin revision sebelum pilot (D12) |
| B-03 | Default profile punya fallback chain (1 entry); per-profile fallback belum dikonfigurasi; paid fallback butuh A2/A3 | Tinggi | 2026-12-01 | PARTIAL | N01: default fallback verified; per-profile = N05/N07 |
| B-04 | max_in_progress=2 OFFLINE_VERIFIED pada ASPRI/Supervisor; effective dispatcher cap bergantung pada gateway launch profile, bukan worker profile config | Tinggi | 2026-12-01 | PARTIAL | N07-A: config set; effective enforcement RUNTIME_NOT_VERIFIED |
| B-05 | auto_decompose=false VERIFIED pada 6 profile baru (N02); default profile masih true | Menengah | 2026-12-01 | PARTIAL | N02 config set verified; default untouched |
| B-06 | auto_subscribe_on_create=false VERIFIED pada 6 profile baru (N02); default profile masih true | Rendah | 2026-12-01 | PARTIAL | N02 config set verified; default untouched |
| B-07 | PyYAML tidak tersedia di Python bundled Hermes | Rendah | 2026-12-01 | OPEN | Jangan bergantung; instalasi butuh persetujuan |
| B-08 | Paket token Owner belum teridentifikasi | Tinggi | 2026-12-01 | OPEN | Owner memberikan info (A2) |
| B-09 | Runtime python/system & node/system tidak dapat diverifikasi | Rendah | 2026-12-01 | OPEN | Catat sebagai PARTIAL |
| B-10 | AGENTS.md write diblokir approval prompt timeout | Tinggi | 2026-12-01 | RESOLVED | AGENTS.md berhasil ditulis pada sesi review |
| B-11 | Sandbox isolation (WSL2/Docker) belum tersedia | Menengah | 2026-12-01 | DEFERRED | Pivot v0.3: supervised-only sampai isolasi tersedia; P04 sandbox proposal sebagai referensi |
| B-12 | BudgetLedger hard cap tidak ditegakkan native | Tinggi | 2026-12-01 | DEFERRED | Pivot v0.3: manual oversight + provider limits; custom ledger deferred |
| B-13 | ASPRI backend=profile_routes CONFIGURED; delegation toolset dihapus dari ASPRI CLI allowlist N07-A; runtime activation BLOCKED sampai explicit toolset subset terverifikasi | Menengah | 2026-12-01 | BLOCKED | N07-A: route configured but unusable from new ASPRI CLI sessions |
| B-14 | CLI profile creation VERIFIED (N02); GUI profile creation masih UNKNOWN | Rendah | 2026-12-01 | PARTIAL | Dashboard GUI test di N04/N05 |
| B-15 | Create/resume native ada; belum terbukti chat ASPRI dapat membuka Project Room sendiri | Menengah | 2026-12-01 | LIMITED | N05 SOURCE: Desktop RPC dan Sessions API berbeda; uji asosiasi cwd dan Main Office saat N07 |
| B-16 | Board ai-house-pilot diarsipkan N07-A; project-board link belum dikonfigurasi; interface ada di kanban_tools.py:134 | Menengah | 2026-12-01 | NOT RUN | N07-A: board archived (0 tasks); link target N07-B |
| B-21 | Tool allowlist enforcement untuk delegation child | Menengah | 2026-12-01 | PARTIAL | N07-A: platform_toolsets.cli eksplisit + no_mcp per profile; MCP disabled per-profile; delegation dihapus dari ASPRI CLI; tetapi profile_routes child menggunakan target profile config sendiri, bukan parent allowlist |
| B-22 | Protected completion enforcement | Menengah | 2026-12-01 | LIMITED | N06: review_dispatch=false (downstream QA card); binding hak penutupan masih policy |
| B-23 | Dispatcher ownership: gateway launch profile tidak teridentifikasi; dispatcher menyapu semua board non-archived | Menengah | 2026-12-01 | PARTIAL | N07-A: board pilot diarsipkan agar tidak ikut dispatch; launch profile config tidak diubah |
| B-17 | MoA disabled pada enam profile organisasi (N06); default profile masih MoA enabled | Rendah | 2026-12-01 | PARTIAL | N06: moa.enabled=false per-profile; default tidak diubah; auxiliary reasoning N08 |
| B-18 | Profile-specific fallback not verified | Menengah | 2026-12-01 | OPEN | N05/N07 |
| B-19 | Credential inheritance between profiles not tested | Menengah | 2026-12-01 | OPEN | N05/N07 |
| B-20 | Hostinger MCP in default profile; should not inherit to workers | Menengah | 2026-12-01 | OPEN | N06/N07 |
