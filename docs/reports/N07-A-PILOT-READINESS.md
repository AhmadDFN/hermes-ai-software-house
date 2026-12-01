# N07-A — Pilot Preflight & Access Readiness

Checkpoint preflight untuk N07-B runtime smoke. Tidak ada provider call, worker, task runnable, session aktif, atau login.

## Status legend

SOURCE_VERIFIED = cocok dengan source code; OFFLINE_VERIFIED = dibaca kembali dan cocok; CONFIGURED = tertulis di config.yaml; POLICY = instruksi berbasis kebijakan; RUNTIME_NOT_VERIFIED = tidak dieksekusi pada runtime; BLOCKED = prasyarat tidak terpenuhi.

## 1. Apakah ASPRI siap melakukan konsultasi Supervisor?

**TIDAK SIAP. BLOCKED.**

ASPRI `delegation.backend=profile_routes` tetap CONFIGURED dengan `default=supervisor`. Namun `delegation` toolset **dihapus** dari ASPRI `platform_toolsets.cli` allowlist (N07-A). Sesi ASPRI baru tidak memiliki `delegate_task` tool. Route tidak dapat dipanggil sampai:

1. Owner menyetujui N07-B smoke dengan batas biaya eksplisit.
2. `delegation` ditambahkan kembali ke ASPRI CLI allowlist.
3. Setiap `delegate_task` call menyertakan `toolsets=[...]` eksplisit nonkosong.
4. Effective child toolset diverifikasi sebelum dispatch.

Alasan: `profile_routes` child menggunakan **target profile's own config, identity, credentials, skills, dan SOUL.md** (source: `plugins/advanced-delegation/profile_routes.py:16-19`). Parent allowlist tidak membatasi child. `inherit_mcp_toolsets: false` hanya menambah kembali MCP yang hilang dari subset yang dipersempit; tanpa subset eksplisit, child mewarisi SEMUA parent tools termasuk MCP (source: `tools/delegate_tool_toolsets.py:99-110`).

## 2. Apakah effective tool allowlist dapat dibuktikan?

**PARTIAL. OFFLINE_VERIFIED untuk profile-level; BLOCKED untuk child.**

| Profile | platform_toolsets.cli | Effective built-in (tools list) | MCP hostinger.enabled | Status |
|---|---|---|---|---|
| aspri | [file, skills, todo, clarify, no_mcp] | file, skills, todo, clarify | false | OFFLINE_VERIFIED |
| supervisor | [file, skills, todo, clarify, kanban, no_mcp] | file, skills, todo, kanban, clarify | false | OFFLINE_VERIFIED |
| frontend | [file, terminal, skills, todo, clarify, no_mcp] | terminal, file, skills, todo, clarify | false | OFFLINE_VERIFIED |
| backend | [file, terminal, skills, todo, clarify, no_mcp] | terminal, file, skills, todo, clarify | false | OFFLINE_VERIFIED |
| tester | [file, terminal, code_execution, skills, todo, clarify, no_mcp] | terminal, file, code_execution, skills, todo, clarify | false | OFFLINE_VERIFIED |
| reviewer | [file, skills, todo, clarify, no_mcp] | file, skills, todo, clarify | false | OFFLINE_VERIFIED |

`no_mcp` sentinel: `_merge_mcp_servers` menghapus semua MCP server dari hasil jika `no_mcp` ada dalam list (source: `hermes_cli/tools_config.py:750-751`). Runtime variant (`_load_enabled_toolsets`) memanggil `_get_platform_tools(cfg, "cli", include_default_mcp_servers=True)` (source: `tui_gateway/agent_factory.py:443`), tetapi `no_mcp` dalam list tetap menghapus MCP. `mcp_servers.hostinger.enabled: false` per-profile adalah pertahanan kedua.

**Peringatan:** `hermes tools list` menampilkan baris "MCP servers: hostinger all tools enabled" karena CLI membaca metadata `mcp_servers` config, bukan hasil resolver `_get_platform_tools(include_default_mcp_servers=False)`. Baris itu adalah tampilan konfigurasi, bukan bukti tool efektif. Bukti efektif adalah `no_mcp` dalam allowlist + `enabled: false` per-profile.

**Child delegation:** BLOCKED. `delegate_task` dengan `toolsets` eksplisit mengintersect dengan parent tools; tanpa `toolsets`, child mewarisi parent tools. Tidak ada native config key untuk default toolset subset delegation. Verifikasi runtime child toolset belum dilakukan.

## 3. Apakah Hostinger benar-benar tidak tersedia pada consultation child?

**TIDAK DAPAT DIBUKTIKAN OFFLINE.**

Hostinger MCP `enabled: false` pada keenam profile config.yaml. `no_mcp` dalam `platform_toolsets.cli` menghapus MCP dari resolver profile-level. Namun consultation child via `profile_routes` menggunakan target profile config sendiri; jika target profile memiliki MCP enabled, child mendapatkannya. Saat ini keenam profile memiliki Hostinger disabled, jadi child profile_routes ke supervisor seharusnya tidak mendapat Hostinger — tetapi ini belum terverifikasi runtime karena delegate_task tidak dijalankan.

Stop condition N07-B: jika Hostinger muncul pada consultation child, hentikan smoke immediately.

## 4. Status route dan credential setiap profile

| Profile | model.default | model.provider | Provider def | Credential | Fallback | Status |
|---|---|---|---|---|---|---|
| aspri | gpt-6.2-sol | openai-codex | SOURCE_VERIFIED (providers registry) | AUTH_RUNTIME_NOT_VERIFIED (Codex OAuth, shared subscription) | [] (OFFLINE_VERIFIED) | CONFIGURED |
| supervisor | gpt-6.2-sol | openai-codex | SOURCE_VERIFIED | AUTH_RUNTIME_NOT_VERIFIED | [] | CONFIGURED |
| frontend | glm-5.3-flash | custom:tamsroute | SOURCE_VERIFIED (custom_providers: tamsroute) | AUTH_RUNTIME_NOT_VERIFIED (API key di .env, tidak dibaca) | [] | CONFIGURED |
| backend | glm-5.3-flash | custom:tamsroute | SOURCE_VERIFIED | AUTH_RUNTIME_NOT_VERIFIED | [] | CONFIGURED |
| tester | glm-5.3-flash | custom:tamsroute | SOURCE_VERIFIED | AUTH_RUNTIME_NOT_VERIFIED | [] | CONFIGURED |
| reviewer | gpt-6.2-sol | openai-codex | SOURCE_VERIFIED | AUTH_RUNTIME_NOT_VERIFIED | [] | CONFIGURED |

Default profile: `plugins.enabled = ["advanced-delegation", "rtk-rewrite", "superpowers"]`. Organization profiles: `plugins.enabled` tidak diset (Config key not set) — plugin enablement adalah home-level, bukan per-profile. Semua profile berbagi plugin registry yang sama dari active Hermes home.

Entitlement Codex dan tamsroute hanya dapat dibuktikan melalui provider request → AUTH_RUNTIME_NOT_VERIFIED. Owner perlu melakukan login Codex OAuth melalui GUI jika belum aktif (tidak dapat diverifikasi tanpa provider call).

## 5. Apakah fallback berbayar dapat dicegah dalam scope pilot?

**PARTIAL. Config-level dicegah; runtime tidak terbukti.**

| Kontrol | Status | Bukti |
|---|---|---|
| fallback_providers=[] per profile | OFFLINE_VERIFIED | `hermes -p <role> config get fallback_providers` = [] |
| delegation.fallback_providers=[] (ASPRI) | OFFLINE_VERIFIED | `hermes -p aspri config get delegation.fallback_providers` = [] |
| auxiliary.free_only=true per profile | OFFLINE_VERIFIED | Mencegah OpenRouter paid lane untuk auxiliary |
| Default profile fallback chain | NOT MODIFIED | Default profile punya 5 fallback entries (glm-5.2, gemini-4-hydrogen, sitedew-xk, nemotron-3.5-super-vl-free, ...); tidak diubah |
| Child fallback inheritance | SOURCE_VERIFIED | Pinned child (provider/model set) tidak mewarisi parent chain; unpinned child mewarisi jika `fallback_providers` absent/null (source: `tools/delegate_tool_config.py:556-567`) |
| Runtime fallback activation | RUNTIME_NOT_VERIFIED | Tidak ada provider call untuk memverifikasi |

Default profile fallback chain tetap utuh dan tidak boleh diubah (default profile di luar scope). Jika sesi organization profile somehow mewarisi default fallback (via shared home config merge), fallback berbayar dapat terjadi. `fallback_providers=[]` per profile adalah pertahanan eksplisit; resolver effective belum diverifikasi runtime.

## 6. Siapa dispatcher pilot yang berwenang?

**TIDAK DAPAT DITENTUKAN. B-23.**

Source (`gateway/kanban_watchers.py:226-255`): dispatcher boot membaca config dari gateway launch profile. `dispatch_in_gateway` dibaca dari `kanban_cfg` yang berasal dari `_load_config()` — config profile yang menjalankan gateway. Singleton lock (`kanban/.dispatcher.lock`) menserialisasi semua gateway pada machine-global root.

Pemilik gateway launch profile tidak teridentifikasi dari config atau CLI. `hermes profile list` menunjukkan semua profile "running" tetapi tidak menunjukkan profile mana yang menjadi launch profile. Mengubah `dispatch_in_gateway=false` pada worker profile tidak menghentikan gateway launch profile's dispatcher.

**Tindakan N07-A:** Board `ai-house-pilot` diarsipkan (`hermes kanban boards rm ai-house-pilot`). Dispatcher hanya menyapu board non-archived (`_list_boards(include_archived=False)`, source: `gateway/kanban_watchers_common.py:40`). Board archived tidak ikut dispatch. Board dapat dipulihkan dengan memindahkan direktori kembali.

Target operasional: Supervisor sebagai dispatcher tunggal untuk pilot. Realisasi menunggu N07-B dengan gateway launch profile teridentifikasi atau `dispatch_profiles` allowlist dikonfigurasi.

## 7. Apakah board tetap kosong dan aman?

**YA. OFFLINE_VERIFIED.**

| Item | Status |
|---|---|
| Board ai-house-pilot status | ARCHIVED (diarsipkan N07-A) |
| Task count sebelum archive | 0 (DB query: `SELECT status, count(*) FROM tasks GROUP BY status` → empty) |
| Board DB path | `kanban/boards/_archived/ai-house-pilot-1796130244/kanban.db` |
| Board files | board.json, kanban.db, kanban.db-shm, kanban.db-wal, kanban.db.dispatch.lock, kanban.db.init.lock |
| Active boards | 1 (default, empty) |
| Dispatcher sweep | Tidak menyentuh board archived |
| Recovery | Pindahkan direktori kembali ke `kanban/boards/ai-house-pilot/` dan hapus tombstone board.json |

## 8. Bagaimana quality gate akan digunakan?

Downstream QA card sebagai satu-satunya jalur review. `review_dispatch=false` pada supervisor dan reviewer. Developer DONE ≠ deliverable PASS. Consumer card bergantung pada QA card, bukan DONE developer. Reviewer != implementer. Completion evidence: project ID, task ID, AC, artifact revision/SHA, test version, test results, reviewer identity, review decision.

Protected enforcement: LIMITED (policy + supervised completion, bukan hard gate). Reviewer tidak dapat mengubah implementasi yang direview (reviewer CLI allowlist: file, skills, todo, clarify — tidak ada terminal, write, atau code_execution).

## 9. Apakah synthetic fixtures siap?

**YA. OFFLINE_VERIFIED. 4/4 test PASS.**

| Fixture | Path | Marker | Test result |
|---|---|---|---|
| PPDBM-SYN | pilot/fixtures/PPDBM-SYN/ | FIXTURE_ONLY_PPDBM | 2/2 PASS |
| MOODLE-SYN | pilot/fixtures/MOODLE-SYN/ | FIXTURE_ONLY_MOODLE | 2/2 PASS |

Fixture berisi: project.json (identity + AC), README.md, test_project.py (deterministic unittest). Tidak ada data produksi, tidak ada aplikasi, tidak ada database. Marker berbeda untuk verifikasi cross-project separation.

## 10. Estimasi biaya minimum smoke test

Estimasi konservatif (bukan benchmark aktual; harga UNKNOWN jika tidak tersedia):

| Stage | Skenario | Model | Estimasi calls | Estimasi token/call | Estimasi biaya |
|---|---|---|---|---|---|
| 1 | ASPRI route Codex | gpt-6.2-sol | 1 | ~3K in + ~1K out | Subscription quota |
| 1 | ASPRI→Supervisor consult | gpt-6.2-sol (2 profile) | 2 | ~5K + ~2K | Subscription quota |
| 2 | Specialist Junior route tamsroute | glm-5.3-flash | 1 | ~5K + ~2K | ~$0.01–0.02 |
| 2 | Synthetic task + test | glm-5.3-flash | 1–2 | ~8K total | ~$0.02–0.04 |
| 2 | Independent review | gpt-6.2-sol | 1 | ~4K + ~1K | Subscription quota |
| 3 | Project creation/reuse | — | 0 (deterministic) | 0 | $0 |
| 3 | Session reuse | — | 0 (deterministic) | 0 | $0 |
| 3 | Escalation Junior→Senior | glm-5.3-flash → glm-5.3 | 2 | ~10K total | ~$0.02–0.05 |

Minimum smoke (Stage 1+2): ~5–7 provider calls. Estimasi tamsroute: <$0.10. Codex: subscription quota (tidak tunai, tetapi menghabiskan kuota bersama).

**Peringatan:**
- 1 task ≠ 1 provider call. Tool loops, auxiliary (title, compression), dan retry dapat menambah calls.
- Auxiliary `free_only=true` membatasi OpenRouter ke `:free` SKU, tetapi auxiliary `provider=auto` mewarisi main model (Codex/tamsroute) untuk title/compression — ini dapat menambah biaya.
- Harga tamsroute UNKNOWN (tidak diverifikasi dari provider).
- Quota Codex bersama UNKNOWN.

Usulan batas tamsroute awal: **$0.50** untuk Stage 1+2 minimum smoke. Belum disetujui Owner. Tidak ada hard budget enforcement native. Supervised spending: hentikan setelah estimasi calls tercapai atau biaya tidak dapat diprediksi.

Stop conditions (dari instruksi N07-A): unauthorized fallback, credential/tool access tidak sesuai, Hostinger muncul pada child, wrong project/workspace, unexpected worker spawn, duplicate dispatch, missing usage/cost, provider error berulang, budget/quota tidak mencukupi, evidence tidak mendukung kelanjutan.

## 11. Apa yang perlu dilakukan Owner secara manual?

1. **Login Codex OAuth** melalui Hermes Desktop GUI jika belum aktif untuk profile aspri/supervisor/reviewer. Tidak dapat diverifikasi tanpa provider call.
2. **Tetapkan batas biaya tamsroute** eksplisit untuk Stage 1+2 smoke (usulan $0.50).
3. **Konfirmasi quota Codex** bersama tersedia untuk ~5–7 calls.
4. **Putuskan apakah N07-B diizinkan** dengan stop conditions di atas.
5. **Buka Project Room** secara manual jika N07-B menguji session creation/reuse (automatic Desktop tab opening dari chat ASPRI masih LIMITED).

## 12. Apa yang masih BLOCKED?

| ID | Blocker | Status |
|---|---|---|
| B-13 | profile_routes runtime activation | BLOCKED — delegation dihapus dari ASPRI CLI; route unusable dari sesi baru |
| B-21 | Tool allowlist enforcement untuk child | PARTIAL — profile-level OFFLINE_VERIFIED; child BLOCKED sampai toolset subset eksplisit diverifikasi runtime |
| B-22 | Protected completion enforcement | LIMITED — policy + supervised completion |
| B-23 | Dispatcher ownership | PARTIAL — board archived; launch profile tidak teridentifikasi |
| B-15 | Automatic Desktop tab opening dari chat | LIMITED — source ada, otomasi UNKNOWN |
| B-18 | Profile-specific fallback | RUNTIME_NOT_VERIFIED — config=[] per profile; resolver effective belum diuji |
| B-19 | Credential inheritance antar-profile | RUNTIME_NOT_VERIFIED — `--no-credentials` mencegah copy; shared quota tetap |
| B-20 | Hostinger MCP inheritance ke worker | PARTIAL — MCP disabled per-profile + no_mcp; child runtime belum diverifikasi |

## 13. Rollback information

Snapshot: `backups/N07-A-before-20261201-195443.zip`
SHA-256: `a33389cab7ae707f58455c6c226239d70b9742e19644a2c85ecfa3ca16496264`
Entri: 15 (14 preimage file + 1 manifest). 6 path baru (fixture) tercatat absent.
Restore test ke scratch: PASS — semua 14 preimage hash-match; 6 path baru absent.

Prosedur rollback dengan izin:
1. Verifikasi hash arsip.
2. Ekstrak ke staging terpisah.
3. Pulihkan 6 config.yaml per-profile dari `hermes/profiles/<role>/config.yaml`.
4. Pulihkan 2 skill SKILL.md dari `hermes/profiles/<role>/skills/ai-house/escalation-handoff/SKILL.md`.
5. Pulihkan board: `mv kanban/boards/_archived/ai-house-pilot-1796130244 kanban/boards/ai-house-pilot` dan hapus tombstone board.json.
6. Hapus 6 file fixture baru jika tidak diperlukan.
7. Bandingkan hash setiap file.

N06 snapshot (`backups/N06-before-20261201-190639.zip`): 20 entries (19 file + manifest). Independent inspection menemukan perbedaan 19 vs 20 — itu hanya manifest.json sebagai entry tambahan, bukan file konfigurasi. Restore test N07-A ke scratch lulus untuk snapshot N07-A. Restore test N06 tidak dijalankan ulang.

## 14. Hasil akhir

**CONDITIONAL GO untuk N07-B.**

Yang siap: profile config, tool allowlist per-profile, MCP disabled, fallback disabled, auxiliary free_only, fixture sintetis, board archived (aman dari dispatch).

Yang belum siap: profile_routes runtime (BLOCKED), child toolset verification (BLOCKED), dispatcher ownership (PARTIAL), credential entitlement (RUNTIME_NOT_VERIFIED).

N07-B dapat dimulai hanya jika Owner:
1. Menyetujui batas biaya eksplisit.
2. Mengizinkan `delegation` ditambahkan kembali ke ASPRI CLI allowlist dengan `toolsets` eksplisit wajib.
3. Mengkonfirmasi credential Codex dan tamsroute aktif.
4. Menerima bahwa Hostinger MCP child verification hanya dapat dibuktikan runtime (stop condition jika muncul).
5. Mengawasi smoke secara langsung (supervised spending, no hard cap).
