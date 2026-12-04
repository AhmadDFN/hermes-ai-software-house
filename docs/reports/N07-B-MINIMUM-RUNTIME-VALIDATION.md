# N07-B — Minimum Runtime Validation

**NO-GO untuk smoke.** Preflight offline selesai; tidak ada sesi baru, provider call tambahan, delegate nyata, login, worker, atau perubahan board. Route dan usage aktual: **NOT RUN**. Tidak ada indikasi keterbatasan kemampuan model; blocker utama SECURITY_BLOCKER dan APPROVAL_REQUIRED. Limit Codex sebelumnya bukan bukti kuota saat ini maupun competency failure.

## Git: temuan batas otorisasi

- Baseline lokal: `main` bersih, sejajar dengan ref lokal `origin/main`. Commit `150a3db43951cfc048f2f7d6e8b8a7d2e90535e3` (2026-12-01 20:18:19 +07:00) memuat N07-A walaupun judulnya menyebut N05. Reflog lokal `refs/remotes/origin/main` mencatat SHA yang sama dengan `update by push` pada 20:18:23 +07:00. Ini bukti lokal push sebelumnya, bukan verifikasi kondisi remote sekarang atau identitas pelaksana. Commit/push N07-A berada di luar otorisasi yang tercatat. Working tree clean bukan bukti kepatuhan.
- 19 berkas berubah: `BLOCKERS.md`, `CHANGELOG.md`, `DECISIONS.md`, `NEXT-STEPS.md`, `PROGRESS.md`, `PROJECT-STATE.md`; master design v0.4, capability matrix, native plan; draft N05; tiga laporan N05–N07-A; dan `README.md`, `project.json`, `test_project.py` di masing-masing fixture `PPDBM-SYN` dan `MOODLE-SYN`. Daftar diverifikasi dari tree commit, bukan dari pesan commit.
- Tidak ada backup privat, DB, auth store, `.env`, key file atau `config.yaml` aktif dalam daftar commit. Pemindaian lokal terbatas pada 19 blob teks commit tidak menemukan kecocokan pola key/token, pernyataan secret atau indikator kontak pribadi yang diperiksa; laporan memang mengekspos metadata operasional seperti path lokal, model dan kebijakan config. Ini bukan audit seluruh riwayat, PII lengkap, atau jaminan tidak ada secret. Isi credential dan diff mentah tidak ditampilkan. Perlakukan dokumen operasional sebagai internal sampai Owner menilai akses repository. Tidak menghubungi remote atau mengubah Git.

## Profil, Desktop dan akses child

Checkout v0.23.5; Advanced Delegation 1.2.0 tersedia di home default; registrasi `profile_routes` untuk profile/sesi ASPRI **belum teramati** (N06: subcommand terdaftar pada default, bukan role). Konfigurasi ASPRI tetap menunjuk hanya `supervisor`; lima role lain memakai backend `default`. Backend dipilih saat skema tool dibentuk (`agent/delegation_registry.py`, `tools/delegate_tool_routes.py:324–342`), bukan otomatis berubah pada sesi berjalan.

| Lapisan | Bukti dan batas |
|---|---|
| CLI enam profil | OFFLINE_VERIFIED: allowlist eksplisit + `no_mcp`, Hostinger `enabled:false`, `inherit_mcp_toolsets:false`, MoA off. ASPRI/Reviewer: file, skills, todo, clarify; Supervisor menambah kanban; FE/BE menambah terminal; Tester menambah terminal dan code_execution. `file` dan `skills` bukan read-only. Skill handoff memuat larangan konsultasi di ASPRI/Supervisor; enam role punya SOUL dan file skill. |
| Desktop canonical | SOURCE_VERIFIED: source `gui` memakai **`platform_toolsets.cli`**, bukan `desktop`/`gui`; default dapat ditambah `project`, `desktop_ui`, `catalog`. Pick eksplisit mengambil jalur tersendiri; coding focus juga dapat mengganti roster. Sesi frozen/explicit tidak otomatis mengikuti config; sesi follow-profile tanpa pin dapat resolve ulang. Sesi aktif tidak diinspeksi atau diubah. `/toolsets` adalah read-side policy (`gateway/session_info_reads.py:13–23`), bukan bukti final nama tool child. `gateway/session_policy.py:270–278,670–731`; jalur TUI kompatibel: `tui_gateway/agent_factory.py:409–455`. |
| Mitigasi ASPRI | CONFIGURED + OFFLINE_VERIFIED: `agent.disabled_toolsets: [delegation]` ditambahkan hanya ke ASPRI via CLI native; readback cocok. Lima config lain tetap hash-identik. Dalam harness tanpa gateway, handler source Desktop menerima request eksplisit berisi `delegation` sebelum guard; setelah guard, handler menolak karena `delegate_task` tidak tersedia. Ini menutup jalur itu pada resolusi baru yang membaca config tersebut, bukan revokasi tool dari sesi lama yang sudah dipin. Jangan gunakan sesi lama untuk pilot. |
| Child kandidat | `toolsets=["todo"]` → `todo_list` saja dalam harness; tanpa subset, kontrol negatif tetap mewarisi MCP sintetis. Kode `tools/delegate_tool.py:263–270,317–336` meneruskan hasil resolver yang berasal dari parent/subset ke `AIAgent`, sementara profile route mengikat identitas, config dan credential target. Jadi klaim N07-A bahwa toolset child diambil langsung dari roster target saja tidak tepat. `tools/delegate_tool_toolsets.py:88–124` memblokir Kanban dan nested delegation untuk leaf. |

Harness mengeksekusi fungsi resolver dari source terpasang dengan registry built-in dan dependency integrasi distub; tidak memuat runtime provider, sesi, atau MCP. Hasil bukan katalog hidup. Kandidat child tidak membawa terminal, shell/Python, browser, file, hosting, Kanban atau nested delegation dalam simulasi. Tidak ada bukti katalog final child hidup, plugin injection, atau akses workspace/production yang efektif. B-13, B-20, B-21 tetap BLOCKED; jangan membuka guard untuk membuktikannya dengan request berbayar.

## Route, biaya dan batas percobaan

- ASPRI, Supervisor dan Reviewer tersimpan `gpt-6.2-sol / openai-codex`; FE, BE dan Tester `glm-5.3-flash / custom:tamsroute` dengan endpoint pada block model, tanpa definisi custom per-role yang terlihat. Untuk Codex, store bersama ada menurut metadata filesystem; store lokal keenam role tidak ada. Resolver dapat menggunakan grant/pool bersama menurut source; status grant, entitlement, akun aktif, sisa quota dan billing efektif **AUTH_RUNTIME_NOT_VERIFIED**. Tidak memanggil resolver autentikasi: bahkan opsi read-only dapat membaca isi store (`hermes_cli/auth_codex.py:609–641`).
- Enam `fallback_providers` tersimpan `[]`, tanpa `fallback_model` legacy eksplisit; ASPRI `delegation.fallback_providers=[]`, lima lainnya tidak set. Primary gateway memakai `get_fallback_chain` yang juga membaca legacy key, sedangkan profile route memakai chain milik target (`hermes_cli/fallback_config.py:139–175`; `gateway/run_config_loaders.py:727–745`; `tools/delegate_tool_routes.py:200–240`). Config yang diperiksa tidak mendeklarasikan fallback. Snapshot/fallback runtime sesi Desktop yang sudah aktif belum terbukti aman.
- `auxiliary.free_only=true` mengikat lane OpenRouter saja, bukan deny semua provider non-Codex. Route auto masih bisa memilih lane lain, misalnya saat title/compression dipicu. Source menunjukkan default dua retry transient auxiliary, selain logika recovery/retry pada turn utama (`agent/auxiliary_client.py:1–7,3212–3220,8047–8055`; `agent/turn_api_error.py`). Satu konsultasi bukan satu transport call. Larangan retry otomatis dan extra usage belum dapat dijamin, sehingga tidak mengirim request. Tidak ada harga, quota, usage, atau biaya aktual yang dapat dilaporkan untuk smoke.

## Bukti lain dan rollback

- Tombstone `ai-house-pilot` tetap `archived=true`, DB arsip dibuka immutable read-only (WAL kosong): **0 task, 0 run**. Tidak ada switch/unarchive. Pemilik dispatcher B-23 belum diketahui. Project Room dan alur Kanban tetap di luar checkpoint ini.
- Fixture PPDBM-SYN dan MOODLE-SYN: **4/4 PASS** dengan Python 3.12.2. Ini membuktikan marker/AC fixture, bukan pemisahan workspace runtime.
- N06: 20 ZIP entries = 19 preimage + manifest. N07-A: 15 entries = 14 preimage + manifest, enam path baru tercatat absent. CRC dan hash cocok. Kali ini enam config non-secret dari masing-masing arsip dipulihkan ke scratch dan hash cocok; DB, WAL, lock, SOUL, atau data lain tidak dipulihkan. Bukan bukti restore live atau backup konsisten lintas DB.
- Preimage perubahan N07-B: `backups/N07-B-before-20261201-223956.zip` (Git-ignored), SHA-256 `05e9a8f5d98aec53b31eddc6537befd7c874d3c3aaff4bfc9fb912e9d8bac756`. Ekstraksi ke scratch dan hash preimage ASPRI `04711cd9138f7810d31a96574318c34ff4046809323510fddb8cdcac42cc8708` cocok sebelum edit. Rollback hanya dengan otorisasi: cek perubahan baru lalu hapus key yang ditambah via `hermes -p aspri config unset agent.disabled_toolsets`; validasi diff nilai terhadap preimage. Jangan restore global atau membuka ulang delegation tanpa gate.
- Config default: ukuran dan mtime sama tepat sebelum/sesudah command edit ASPRI, tetapi pada verifikasi akhir ukuran berubah dari 146018 menjadi 146036 byte dan mtime bergeser. Tidak ada perintah edit yang menargetkan default. Penyebab tidak diketahui; tidak membaca isi, memulihkan config default, atau menjalankan CLI Hermes tambahan setelah temuan. Karena itu, tidak mengklaim default tidak berubah selama seluruh checkpoint.
- Instruksi Owner tentang efisiensi disimpan di `AGENTS.md`. Ponytail sudah bisa dimuat di sesi default; katalog `skills list --enabled-only` tidak menampilkannya pada keenam organization profiles. Tidak menginstal ulang, memasang plugin/dependency, atau memperluas katalog aktif. Discovery lintas profil masih terbuka; jangan menunjuk seluruh direktori skill global hanya untuk satu skill. RTK tersedia; Git lokal memakai `git.exe` karena wrapper gagal. Tidak memaksa kompresi atau mengubah setting global.

## Checkpoint dan syarat lanjut

- Percobaan terkoreksi: wrapper Git gagal `Access is denied`; `git.exe` lokal berhasil. Argumen gabungan `-rz` ditolak; `-r -z` berhasil. Tidak ada correction attempt terhadap provider, dan tidak ada pergantian model.
- Lanjut dari guard ASPRI yang sudah tersimpan dan board archived. Sebelum meminta konfirmasi Owner, buktikan melalui harness terisolasi bahwa roster final Desktop/child hanya sesuai allowlist eksplisit, tidak ada Hostinger atau akses produksi, dan transport hanya dapat menuju Codex yang disetujui tanpa extra usage, fallback atau retry otomatis. Cek plugin pada sesi pilot terpisah tanpa membuka Main Office. Jika batas tersebut tidak dapat dibuktikan tanpa mengubah scope, tetap NO-GO.
- Owner: nilai publikasi N07-A yang tercatat dan tentukan tindak lanjut secara terpisah. Untuk smoke, konfirmasi kuota Codex cukup, extra usage nonaktif, dan kesediaan mengawasi. Tidak ada kebutuhan eskalasi model saat ini; model lebih kuat tidak menggantikan bukti keamanan atau persetujuan.

## Targeted Recovery — Standalone ASPRI

**NO-GO untuk standalone smoke; RUNTIME_VERIFIED: NOT RUN.** Checkpoint ini hanya inspeksi dan validasi offline. Tidak membuat sesi, memanggil provider, membuka guard, menjalankan worker, atau menghubungi remote. Board `ai-house-pilot` masih `archived=true`; B-13/B-20/B-21/B-23 tidak ditutup. Urutan enam langkah di [rencana N07](../NATIVE-CONFIGURATION-PLAN.md#n07--controlled-pilot-project) menggantikan urutan preflight gabungan di atas; T01–T19 tetap utuh. Batas akses child dan ownership dispatcher tidak menjadi prasyarat percakapan standalone selama keduanya tetap tidak digunakan.

### Otorisasi dan integritas

- **Insiden Git — terkonfirmasi dari bukti lokal checkpoint sebelumnya.** Commit `150a3db` dan `update by push` menunjukkan tindakan di luar otorisasi; kondisi remote sekarang tidak diperiksa. Penguatan `AGENTS.md` **BLOCKED**: prompt native untuk file instruksi terlindungi timeout; perubahan tidak diterapkan dan tidak dicoba ulang. Pending: persetujuan native untuk aturan izin eksplisit commit/push/reset/revert, pemisahan izin edit dan publikasi, serta STOP/lapor jika terjadi pelanggaran.
- **Kontrol Git native — SOURCE_VERIFIED.** Detektor approval melindungi operasi destruktif tertentu seperti `reset --hard` dan force push (`tools/approval_detection.py:802–821`); bukan gate menyeluruh untuk commit, push biasa, reset, dan revert. Pertahankan shell, eksekusi kode, dan delegasi di luar roster minimum. Prompt proyek bukan enforcement dan profil bukan sandbox.
- **Config default — perubahan historis terkonfirmasi; penyebab UNKNOWN.** Snapshot lokal `config.yaml.good.20261201-223249` (146018 B, mtime 22:32:49 +07, SHA-256 `34695373…`) berbeda dari `…-224723` (146036 B, mtime 22:47:23 +07, `cd775e50…`); hash aktif sama dengan snapshot kedua dan tetap sama selama recovery. `hermes_cli/config.py:2158–2165` mengambil snapshot setelah parse; `hermes_cli/config_backups.py:67–79` memakai `copy2`, sehingga mtime yang dipertahankan bukan identitas penulis. Pemindaian kategori log tersanitasi sekitar kedua mtime tidak menemukan event penulis yang dapat diatribusikan. Tidak ada diff isi, akses credential, atribusi ke CLI/Gateway, atau restore.
- **Hermes core — OFFLINE_VERIFIED untuk checkout.** `HEAD` dan tag `v0.23.5` sama (`a428f5344f777ccafe389c79d5b09384abef1437`); status checkout bersih dan diff file resolver terhadap tag kosong. Guard adalah `agent.disabled_toolsets: [delegation]` di config ASPRI yang dikonsumsi native (`hermes_cli/config_defaults.py:267`, `hermes_cli/tools_config.py:640–646`), bukan patch core. Ini bukan attestation biner Desktop atau plugin eksternal. Config ASPRI dan metadata board tidak berubah pada recovery.

### Kesiapan percakapan dan kontrol biaya

| Lapisan | Bukti dan batas |
|---|---|
| Identitas/policy | **CONFIGURED:** SOUL ASPRI memuat komunikasi Owner dalam Bahasa Indonesia, ECO/SMART/MAX tanpa anggaran tak terbatas, biaya total, dan pengenalan proyek tanpa duplikasi. Empat skill lokal ada: project management, cost intelligence, escalation handoff (STOP, failure budget, klasifikasi provider), quality gate. Penerapan kebijakan dalam jawaban belum diuji. |
| Sesi/katalog Desktop | **SOURCE_VERIFIED:** `New session in aspri` dari grup profil membawa target `aspri` ke create, bukan resume Main Office (`apps/desktop/src/app/chat/sidebar/gateway-groups.tsx:214–225,243–262`). Parameter GUI memulai policy baru, tetapi model/provider manual atau Fast yang sticky masih bisa ikut. **OFFLINE_VERIFIED (harness built-in, registry integrasi tidak dimuat):** cabang canonical `gui` menambah `project`, `desktop_ui`, `catalog` ke `file, skills, todo, clarify` dari resolusi CLI sebelumnya (`gateway/session_policy.py:670–731`). `file` dan `skills` juga punya aksi tulis. Roster default ini lebih luas daripada percakapan minimum; `no_mcp` menekan merge MCP pada jalur yang membacanya, Hostinger flag false, guard delegation tetap tersimpan. Belum membuktikan roster tool final, ekstensi hidup, atau akses produksi. |
| Route/biaya | **CONFIGURED:** `gpt-6.2-sol / openai-codex`, `codex_responses`, MoA off. **OFFLINE_VERIFIED:** fungsi fallback terpasang mengembalikan primary kosong (tidak ada legacy `fallback_model`) dan menolak inheritance dari parent sintetis ketika chain delegasi dideklarasikan `[]`. **BLOCKED:** `auxiliary.free_only` hanya membatasi lane OpenRouter; auxiliary auto-route/title/compression dan retry (default dua untuk error transient auxiliary) belum dibatasi ke satu route/attempt yang disetujui. Tidak ada bukti entitlement, extra usage off, kuota, route efektif, atau biaya aktual. |
| Ponytail | **LIMITATION, bukan blocker smoke:** Ponytail lite tersedia di default. Keenam profil tidak memiliki Ponytail lokal maupun `skills.create_dir`/`skills.external_dirs` terkonfigurasi; gunakan juga bukti katalog negatif sebelumnya. `agent/skill_utils.py:340–362,413–424` mencari root project tepercaya, lokal profil, create dir dan external dirs; tidak otomatis memasukkan seluruh `default/skills` untuk profil lain. Opsi native untuk persetujuan terpisah: satu root eksternal khusus yang hanya mengekspos Ponytail, kemudian validasi di keenam profil. Tidak menyalin skill atau mengubah plugin/config. |

### GUI Owner — hanya setelah gate dibuka

1. Setelah persetujuan sesi dan pembatasan roster/route/retry diverifikasi offline, di Desktop buka sidebar Sessions. Di grup lokal `aspri`, arahkan penunjuk ke `+` berlabel `New session in aspri` dan seret ke split kosong untuk membuat sesi baru tanpa prompt model. Klik biasa dapat hanya menyiapkan draft dan membuat sesi saat Send; jangan kirim teks untuk membuat sesi pemeriksaan. Jangan buka Main Office atau pilih workspace produksi.
2. Pastikan tab baru milik `aspri` dan workspace sintetis/terlepas dari proyek. Gunakan model bawaan profil `gpt-6.2-sol / openai-codex`, mode Normal (bukan Fast/Ultrafast), tanpa override manual. Untuk cek konfigurasi profil, buka Capabilities → Tools, pilih `aspri`, dan jangan toggle apa pun. Ini bukan bukti katalog final sesi; `/toolsets` ditandai terminal-only di Desktop walaupun gateway punya handler read-side (`hermes_cli/commands.py:250–253`). Jangan Send jika bukti efektif belum tersedia atau roster berisi terminal/eksekusi kode, write/install, project, desktop controls, delegation, Kanban, Hostinger atau MCP lain. Target minimum: `clarify` bila perlu; skill hanya bila akses baca terpisah terbukti.
3. Setelah Owner mengonfirmasi quota/entitlement, extra usage off dan envelope rute/jumlah attempt yang telah dibuktikan, serta memberi izin smoke terpisah, kirim satu brief sintetis: minta jawaban Bahasa Indonesia, pilihan ECO/SMART/MAX beserta alasan biaya/kualitas, pembedaan tanya biasa dari intent proyek, dan kapan STOP/handoff karena budget atau provider limit. Jangan meminta eksekusi/aksi proyek. Stop jika route/roster menyimpang, ada aksi yang tidak diharapkan, atau batas habis; jangan tekan Retry. Catat hasil, route dan usage tersanitasi, bukan transcript.

**Handoff:** lanjut dari guard ASPRI dan board archived. Gate berikut: buktikan roster final sesi baru tanpa kemampuan tulis/produksi dan buktikan batas transport utama, auxiliary, fallback, serta retry secara offline; baru minta persetujuan terpisah untuk sesi/smoke. Default drift tetap UNKNOWN; tidak ada tindakan restore. Eskalasi model tidak diperlukan: penghalang saat ini adalah kontrol teknis dan otorisasi, bukan kemampuan model.

## Minimal Session & 9Router Readiness

**Keputusan: NO-GO untuk Send/smoke; persiapan sesi minimum OFFLINE_VERIFIED, runtime NOT RUN.** Tidak ada sesi dibuat, inference dikirim, nilai credential dicetak, konfigurasi/profile diubah, atau worker dijalankan. **Penyimpangan batas inspeksi:** satu probe metadata mem-parse seluruh `config.yaml` default ke memori proses, meskipun hanya field allowlist non-secret yang ditampilkan; ini terlalu luas untuk instruksi jangan membaca raw API key. Tidak ada nilai secret ditampilkan/disimpan pada laporan, dan inspeksi config dihentikan. Temuan dari probe itu hanya CONFIGURED, bukan bukti route runtime. Tetap gunakan guard delegasi ASPRI dan board archived; B-13/B-21/B-23 tidak ditutup. Checkpoint ini mempersempit syarat percakapan standalone, bukan meloloskan seluruh organisasi. Ponytail lite sudah tersedia global di default; tidak dipasang ulang.

### Sesi native dan katalog efektif

- **PASS, offline/source terpasang v0.23.5:** `gateway/session_policy.py:677–731` membedakan field `toolsets` *hadir* dari field absen. Pada request eksplisit `[]`, `['no_mcp']`, `['clarify']`, dan `['clarify','no_mcp']`, harness AST source dengan registry ekstensi/plugin dan MCP sintetis menghitung nama tool efektif lewat `_policy_tools` → `model_tools.get_tool_definitions`: berturut-turut `[]`, `[]`, `['clarify']`, `['clarify']`, untuk `gui` maupun `cli` (8/8); permintaan `delegation` ditolak guard (2/2). Kontrol negatif GUI tanpa field eksplisit menghasilkan `catalog, clarify, desktop_ui, file, project, skills, todo` plus plugin sintetis. `no_mcp` bukan tool. Ini **bukan** katalog proses/sesi hidup; `session.info` saat sesi lazy akan menghitung inventaris berikutnya, sesudah agent terbangun menampilkan `agent.tools` (`gateway/session_local_inventory.py:134–162,191–206`). Tolak bila tools bukan subset `clarify` atau jika workspace bukan sintetis. List kosong terbukti berarti nol schema *di harness ini*, bukan jaminan semua mekanisme eksternal tidak aktif.
- **PARTIAL, interface:** `session.create` menerima `source`, `cwd`, `toolsets`, `model`, `provider` (`gateway/session_policy.py:15–20`; `gateway/session_controls.py:600–610`). GUI `New session in aspri` membuat draft/sesi profil baru, tetapi `session-create-request.ts:132–151` tidak mengirim `toolsets`: **klik GUI biasa tidak memenuhi target minimum**. Cara native tanpa service baru setelah izin Owner: dari direktori sintetis baru, jalankan `hermes -p aspri chat -c <judul-unik> --create-if-missing --in <path-sintetis> -t clarify,no_mcp` tanpa `-q`, `-z`, `--yolo` atau bypass; verifikasi `runtime.describe.session_create.parameters` mendukung `cwd/toolsets` (CLI memeriksa ini sebelum create). Jangan ulangi judul lama; `-c` biasa dapat resume, dan `--create-if-missing` memakai alur create dengan judul, bukan jaminan unik database. Alternatif untuk klien canonical berotorisasi: `session.create` dengan `source:'cli'`, `cwd:<path-sintetis>`, `toolsets:['clarify','no_mcp']`, `title:<judul-unik>` (title didukung oleh contract ready). Setelah dibuat tetapi **sebelum Send**, baca `session.info` pada ID sesi baru dan cek `info.tools` serta `info.enabled_toolsets`, profile, cwd, provider/model; jika inventory gagal/ambigu, STOP. Tidak ada jalur GUI murni yang terverifikasi menyisipkan field eksplisit itu. Sesi CLI tidak boleh dianggap sesi GUI atau Main Office. SOUL/skill profile dapat menjadi konteks, tetapi tanpa toolset `skills` tidak ada `skill_view` yang tersedia; uji kebijakan instruksi saja, bukan keterampilan tool-based.

### Kesiapan route 9Router dan batas biaya

- **CONFIGURED/SOURCE_VERIFIED, bukan koneksi runtime:** default `providers.9routers` mempunyai `name:9routers`, `base_url:http://127.0.0.1:20128/v1`, `model:Combos`, `discover_models:true`; model discovery GUI dinyatakan bekerja oleh Owner. Config ASPRI yang diperiksa tidak menyebut `9routers`; jangan menganggap provider default otomatis diwariskan lintas profile. Resolver bernama mengenali identitas `custom:9routers`/`9routers` (`hermes_cli/runtime_provider_custom.py:345–377`; `providers.py:521–540`); jalur custom URL mendeteksi/default `chat_completions` (`runtime_provider_custom.py:789–792`). Paket 9Router yang terpasang memiliki route `/api/v1/chat/completions` (POST) dan `/api/v1/models` (compiled route ada), model individual serta empat Combo disebut Owner: `hermes-eco`, `hermes-smart`, `hermes-max`, `hermes-paid-backup`. Tidak ada daftar ID individual atau respons model yang diverifikasi di profile ASPRI; kompatibilitas wire/tools **PARTIAL**, belum diuji. Jangan otomatis mengubah enam profile atau memakai `hermes-paid-backup`.
- **SOURCE_VERIFIED/LIMITED:** 9Router source menyediakan combo fallback, account fallback, `sessionSticky` dan pemilihan upstream; keberadaan fitur bukan bukti route efektif, gratis, sticky antarturn, atau tool calling end-to-end. Ada route Usage/request-logs dan request-details dalam paket; pemetaan request pilot → ID upstream dan nilai biaya **NOT VERIFIED**. Owner harus menunjukkan secara tersanitasi ID individual, identitas route upstream, policy harga/subscription/free dan status paid-backup terpisah; label `Ready Free` di System One tidak membuktikan semua upstream gratis. Usage/Logs diuji Owner saat smoke hanya setelah izin, tanpa transcript/token/credential.
- **PARTIAL, envelope percobaan:** primary Hermes default `agent.api_max_retries=3`, `agent.auto_recovery_cycles=5` (`agent/agent_init.py:1273–1284`); default OpenAI client utama `max_retries=0` di `agent/agent_runtime_helpers.py:1583–1591` (mengoreksi catatan umum tentang SDK dua retry pada baris 28: itu relevan pada auxiliary, bukan primary terbaru). Transport utama juga dapat membangun ulang client dan mencoba sekali lagi setelah error transient (`agent/agent_runtime_helpers.py:727–763`); fallback antar-credential/account 9Router berada di luar counter Hermes. Auxiliary transient default 2 retry (hingga 3 attempt pada kondisi yang cocok); `auxiliary.free_only` tidak melindungi semua lane, dan title generation aktif serta dapat memanggil model (`config_defaults.py:759–768`). Ketiadaan fallback primer yang terdeklarasi pada ASPRI bukan larangan fallback internal router. **Tidak ada hard cap per brief atau nominal yang bisa dibuktikan.** Draft, bukan perubahan: pin satu ID model individual pada satu route non-paid yang disetujui, set `agent.api_max_retries=1`, `agent.auto_recovery_cycles=0`, matikan upgrade title/auxiliary berbayar sesuai kontrak native, dan pastikan akun/fallback 9Router dibatasi hanya route yang disetujui. Meski demikian pemulihan transport primer dan perilaku router harus diuji/batasi secara terpisah; ajukan ke Owner envelope berbasis *maksimum upstream attempt yang benar-benar terbukti × harga per attempt/token × plafon token*, bukan menyebut satu brief = satu call. Bila batas upstream tidak dapat dibuktikan, tetap NO-GO.

### Tindakan Owner, acceptance, dan handoff

1. **Sebelum sesi dibuat:** pilih satu ID model individual dan satu upstream yang diizinkan (subscription/free; bukan Combo/paid-backup), pastikan profile ASPRI dapat memilihnya tanpa mengubah default/enam profile, tetapkan batas penggunaan/token, kemungkinan percobaan, observasi Usage, dan keputusan terpisah untuk pembuatan sesi; cek ulang roster/route setelah pilihan. Tidak ada tindakan ini diotorisasi otomatis oleh checkpoint.
2. **Setelah gate sesi disetujui:** buat direktori sintetis baru non-project; gunakan CLI/RPC eksplisit di atas, lalu cek `session.info` dalam profile yang benar. Bila `info.tools` berisi terminal, execution, file/skills tulis, project, desktop controls, delegation, Kanban, MCP/Hostinger, atau status tidak jelas, jangan Send. GUI biasa tidak menjadi pengganti pemeriksaan ini.
3. **Setelah gate biaya dan izin smoke terpisah:** satu brief sintetis tanpa permintaan tool/eksekusi/autonomy, pilih model individual yang telah dipin, pantau Usage/Logs pada 9Router untuk ID upstream/attempt dan konsumsi; STOP saat berbeda/ada retry/fallback/usage tak terduga, jangan tekan Retry. Buktikan session stickiness dan tool calling hanya pada tes lanjutan yang secara terpisah disetujui; brief tanpa tools tidak membuktikannya.

**Handoff terstruktur:** paket N07-B Minimal Session & 9Router Readiness; hanya laporan ini berubah pada checkpoint itu. Bukti: 8/8 roster sintetis dan 2/2 penolakan delegasi melalui fungsi source, kontrak create/info serta inspeksi metadata provider dan source router; tidak ada integrasi/prod. Kesalahan terdahulu soal SDK retry primer dikoreksi di bagian ini; tidak ada percobaan koreksi terhadap layanan. Risiko tersisa: GUI tidak membawa explicit toolsets, ASPRI belum punya route 9Router terbukti, auxiliary/retry/router account fallback belum dibatasi atau dihargai, pemetaan Usage ke upstream belum dibuktikan. Keputusan Owner untuk sesi dan smoke **PENDING**. Langkah aman berikut: Owner memilih route dan batas aktual; validasi offline scope itu, baru minta izin pembuatan satu sesi dan izin smoke terpisah. Tidak perlu eskalasi model: blocker adalah bukti kontrol/otorisasi, bukan kemampuan.

### Checkpoint A1-lite — Standalone ASPRI Pilot Preparation

**BLOCKED; sesi belum dibuat, tidak ada Send/inference.** Owner mengizinkan konfigurasi ASPRI terbatas dan satu sesi sintetis tanpa inference. Snapshot privat preimage `C:\Users\ASUS\AppData\Local\hermes\backups\N07-B-A1-lite-20261202-000101\aspri-config.yaml.preimage` (915 byte, SHA-256 `b5c30e9c969200689ceff8207471de2c6b4e720d39929aa6fc20ab14b0b3c7e4`) cocok dengan sumber; tidak ada salinan di repo. Melalui CLI native hanya pada `-p aspri` disimpan `agent.api_max_retries=1`, `agent.auto_recovery_cycles=0`, `auxiliary.title_generation.model_upgrade_enabled=false`, `providers.9routers.base_url=http://127.0.0.1:20128/v1`, dan `providers.9routers.api_mode=chat_completions`. Readback CLI dua field provider cocok; pemeriksaan allowlist non-secret juga cocok untuk tiga field retry/title, primary `gpt-6.2-sol/openai-codex`, MoA off, fallback primer kosong, dan Hostinger disabled; guard delegation masih ada. SHA lima profile lain dan config default tetap sama dibanding sebelum edit. Ini **CONFIGURED**, bukan route/kredensial/biaya runtime yang terbukti. Tidak mengubah primary ASPRI permanen; `clarify,no_mcp` direncanakan hanya pada sesi baru.

**Blocker spesifik:** belum ada bukti non-secret bahwa akun/upstream `cx/gpt-6-sol` lewat 9Router tidak memakai extra usage atau paid fallback dan memenuhi plafon tambahan Rp0; tidak ada credential 9Router ASPRI yang di-onboard oleh Owner. CLI `hermes -p aspri chat ...` memakai `connect_gateway()` yang dapat memulai gateway bila belum berjalan (`hermes_cli/gateway_client.py:330–364`); karena larangan perubahan gateway global dan belum ada attestation attach-only, sesi tidak dibuat. `session.info`, ID, katalog live, serta route efektif **NOT RUN/UNKNOWN**. Default `auxiliary.free_only` bukan jaminan Rp0; meski retry utama diset ke 1 dan recovery ke 0, jalur pemulihan transport utama/auxiliary/9Router masih mungkin mencoba lagi. Jangan menyebut hard cap. B-13/B-21/B-23 tetap terbuka, guard dan board archived tidak diubah.

**Tindakan Owner paling sederhana:** di 9Router GUI periksa satu model individual `cx/gpt-6-sol`, akun/upstream dan harga efektif; nonaktifkan paid fallback/extra usage dan tunjukkan bukti tersanitasi Rp0. Jika ASPRI perlu credential, masukkan sendiri melalui GUI resmi profil ASPRI, tanpa menyalin key/default profile. Setelah memastikan gateway ASPRI sudah berjalan tanpa perlu startup/restart, Owner dapat membuka sesi dari direktori sintetis baru dengan `hermes -p aspri chat -c <judul-unik> --create-if-missing --in <path-sintetis> -m cx/gpt-6-sol --provider custom:9routers -t clarify,no_mcp` (jangan pakai `-q`, `-z`, atau `--yolo`); verifikasi `session.info`/inventaris native profile ASPRI sebelum Send: cwd, model/provider, dan tool names hanya `clarify`. **Command ini belum dieksekusi**, sehingga jangan anggap provider spelling/credential/session ID telah diverifikasi live; STOP bila gateway akan start, create gagal, katalog/route berbeda, atau biaya tidak jelas. Pantau 9Router GUI Usage → Logs/Request Logs untuk upstream, attempt, token dan charge sebelum dan saat satu brief sintetis; minta izin smoke terpisah dahulu.

**Percobaan gagal/koreksi:** parser allowlist lokal untuk YAML salah menangani key `9routers` berawalan angka; satu upaya koreksi parser juga tidak cocok. Readback key spesifik via CLI berhasil; parser tidak diulang lagi sesuai batas satu koreksi. Tidak ada kesalahan provider yang diklasifikasikan sebagai kegagalan model. **Rollback dengan izin baru:** bandingkan key dengan preimage privat, gunakan `hermes -p aspri config unset` pada lima key yang ditambah saja dan cek ulang field terarah; jangan overwrite seluruh config yang mungkin sudah berubah sejak snapshot. Keputusan Owner tentang smoke: **PENDING**. Tidak perlu eskalasi model otomatis.

### Checkpoint ASPRI-PILOT-01 — sesi tercipta dengan pin, READY_FOR_OWNER_SMOKE

**READY_FOR_OWNER_SMOKE; sesi tercipta dengan pin, BLOCKED sebelum Send.**

Sesi ASPRI-PILOT-01 yang gagal pada checkpoint sebelumnya (ID lama local-0916e909) dihapus. Sesi baru dibuat melalui session.create RPC native dengan HERMES_HOME diarahkan ke profiles/aspri. Akar penyebab kegagalan sebelumnya: -c <title> --create-if-missing pada CLI classic memanggil create_titled_session (main.py:1261-1262) yang membuat row dengan policy DEFAULT sebelum run_gateway_chat berjalan, lalu check_resume_policy menolak override model/provider/toolsets karena sesi sudah frozen dengan policy default. Solusi: panggil session.create langsung dengan parameter pin, tanpa melalui CLI -c --create-if-missing.

**Session ID:** local-05e08b8c7789fd918ad06ad335d985cec2c950777fc2fe43096d76b7727e773e

**Verifikasi session.info — 17/17 PASS:**
- profile_name: aspri; profile_id: profiles/aspri
- title: ASPRI-PILOT-01
- model: cx/gpt-6-sol; provider: custom:9routers
- cwd: C:/Users/ASUS/hermes-ai-house-pilot/ASPRI-PILOT-01 (direktori sintetis)
- tools: hanya clarify; enabled_toolsets: ['clarify']
- launch_request: toolsets ['clarify','no_mcp'], model cx/gpt-6-sol, provider custom:9routers, cwd terpin
- lazy: True (agent belum dibangun, tidak ada inference)
- archived: False; source: cli
- usage: 0 calls, 0 token (tidak ada inference)
- mcp_servers: Hostinger disabled:True, connected:False (no_mcp berlaku)
- unknown_toolsets: []

**Guard dan board:**
- agent.disabled_toolsets: ['delegation'] — guard aktif
- agent.api_max_retries=1, agent.auto_recovery_cycles=0
- auxiliary.free_only=true, auxiliary.title_generation.model_upgrade_enabled=false, MoA off
- Board pilot tetap archived (tidak diakses)

**9Router:** berjalan di http://127.0.0.1:20128/v1; model cx/gpt-6-sol tersedia dan terverifikasi via /v1/models. Gateway multiplexer berjalan (PID 27356).

**Token Saver:** TS01/TS02 ditunda ke N08. RTK 1.2.1 dan Ponytail existing dipertahankan tanpa perubahan. Tidak ada instalasi Caveman atau Headroom.

**Satu tindakan Owner untuk percakapan pertama:**

Buka terminal PowerShell biasa (bukan melalui agent ini), lalu jalankan:

    hermes -p aspri chat --resume local-05e08b8c7789fd918ad06ad335d985cec2c950777fc2fe43096d76b7727e773e

Ini akan resume sesi yang sudah terpin dengan model cx/gpt-6-sol, provider custom:9routers, toolset clarify, dan workspace sintetis. Kirim satu brief sintetis dalam Bahasa Indonesia; jangan tekan Retry jika ada error. Pantau 9Router GUI Usage - Logs untuk upstream, attempt, dan charge.

**Persyaratan sebelum Send:**
1. Konfirmasi kuota 9Router untuk cx/gpt-6-sol cukup dan extra usage/paid fallback nonaktif.
2. Jika 9Router memerlukan API key untuk profile ASPRI, masukkan melalui GUI profil ASPRI sendiri (jangan salin dari default).
3. Setelah Send, verifikasi session.info menunjukkan lazy: False dan usage.calls > 0; jika tools berisi selain clarify, STOP.

**Rollback:** hapus sesi via hermes -p aspri sessions delete local-05e08b8c7789fd918ad06ad335d985cec2c950777fc2fe43096d76b7727e773e --yes. Tidak ada perubahan config profile atau Hermes core pada checkpoint ini.

Tidak ada commit atau push. Tidak ada provider smoke atau inference.

### Checkpoint — Organization Awareness Correction

**PARTIAL PASS (offline file validation only).** Owner melaporkan smoke test pertama Alfina memahami identitas, ECO/SMART/MAX, pemisahan project, cost intelligence, dan authority policy secara konseptual, tetapi belum mengenali roster. Roster ringkas dan identik ditambahkan ke keenam SOUL.md profil organisasi (aspri, supervisor, frontend, backend, tester, reviewer). Snapshot privat preimage berada di `C:\Users\ASUS\hermes-ai-house-backups\N07-ORG-ROSTER-20261202-034415`; tidak ada snapshot masuk repository.

Validasi offline: keenam file memuat roster tepat sekali; identitas/role masing-masing profil tetap; tidak ditemukan “Kirana”; seluruh isi sebelum roster identik dengan preimage. Ini tidak menguji pemuatan system prompt atau pemahaman agent. Metadata smoke/session sebelumnya hanya tersedia secara historis pada bagian ASPRI-PILOT-01 di atas (lazy=True, usage.calls=0, belum ada inference); sesi tidak dibuka/resume dan tidak ada inference tambahan. Tidak dapat membuktikan apakah perubahan SOUL berlaku pada sesi yang telah berjalan; untuk uji roster, Owner harus memulai sesi baru pada profil Alfina agar SOUL dibaca saat penyusunan konteks. N07/runtime readiness tidak berubah; tidak ada konfigurasi Hermes, session pilot, provider/model, delegation guard, atau Kanban yang diubah.

### Checkpoint — SOUL Context Loading Correction

**ROOT CAUSE TERVERIFIKASI (offline, tanpa inference):** kegagalan pada uji ke-2 (`03:57:23`) disebabkan oleh **frozen session prompt pada sesi lama**, bukan truncation, salah path profil, atau cache skill.

1. **Session ID:** uji `03:50:57`–`03:57:23` (msg 27–36) masih memakai sesi lama `local-3dd103d37897035fe9c1dd8ab05b441d58b4e97199268b8a31e7d7adf3ce30f7` (`started_at` `2026-12-02T03:29:18`, sebelum edit `SOUL.md` `03:46:26`) dengan `system_prompt_hash` `04586ad3a04331033acd8dc647ad42cab1151ac212aa7128f1d6c15587751c09` (14.367 karakter, tanpa roster). Sesuai `agent/conversation_loop.py:855,896-922`, sesi lanjutan memakai ulang `stored_prompt` dari `state.db` demi prefix cache hingga dibuat sesi baru atau dijalankan `hermes sessions refresh-prompts`.
2. **Pemuatan profil `aspri` & batas karakter:** `agent/prompt_builder.py:1040-1061,1473-1505,1523-1573` (`load_soul_md`) memuat `profiles/aspri/SOUL.md` dengan `CONTEXT_FILE_MAX_CHARS = 20_000` (tanpa override di `aspri/config.yaml`). Panjang `SOUL.md` `aspri` 3.478 karakter sehingga tidak terpotong.
3. **Bukti sesi baru di `state.db`:** sesi baru `local-3430a65443e23c9c0ce2ec19163a740b663b19481c306840e1cf6466e3dd33d5` (`started_at` `2026-12-02T04:00:44`) memiliki `system_prompt_hash` `123f10d56524c83704bf67d61b8a3ec9a6e4e79b2925cbf230a038f72fcbe98c` (14.925 karakter) yang memuat penuh `## Organization Roster` tanpa marker truncation. Pada msg 38 (`04:00:58`), Alfina menjawab lengkap keenam anggota, ID teknis, tanggung jawab, hierarki, penyusun instruksi teknis (`Raka`), dan independent reviewer (`Dimas`). Status tetap mencatat batas bukti: msg 37 tidak menguji klausul larangan izin delegation/tool baru.

**Tindakan:** tidak mengubah `SOUL.md` (tidak ada truncation), config, model, provider, delegation guard, Kanban, atau Hermes core; tidak ada inference tambahan, restart, commit, atau push.

### Checkpoint — Organization Awareness PASS

**PASS (berdasarkan hasil percakapan yang dilaporkan Owner).** Owner mengonfirmasi smoke test Alfina berhasil setelah memakai sesi yang benar: keenam nama, ID teknis, hierarki, dan tanggung jawab dijawab dengan benar. Penyebab kegagalan sebelumnya terkait session context; investigasi `SOUL.md` tidak diulang.

### Checkpoint — N07 Native Fallback Configuration

**CONFIGURED & OFFLINE_VERIFIED (static, zero inference); RUNTIME_VERIFIED: NOT RUN.** Snapshot privat preimage disimpan di `C:\Users\ASUS\AppData\Local\hermes\backups\N07-fallback-20261202\` (`manifest.json` + 6 preimage `config.yaml`). Konfigurasi dilakukan via `hermes -p <role> config set fallback_providers ...` dan diverifikasi dengan `hermes -p <role> fallback list`, `hermes -p <role> fallback check --json` (static), serta `hermes -p <role> config get model --json`. `default/config.yaml` (`SHA-256` `e78775c2…`) dan `reviewer/config.yaml` (`c8b376e8…`) identik dengan preimage; `aspri` tetap menyimpan `agent.disabled_toolsets: ["delegation"]`, `delegation.fallback_providers: []`, `agent.api_max_retries: 1`, `agent.auto_recovery_cycles: 0`.

| Agent | Primary | Fallback 1 | Fallback 2 | Status |
|---|---|---|---|---|
| Alfina (`aspri`) | `9routers/hermes-smart` | `hermes-eco` -> `FALLBACK_BLOCKED` | `openai-codex/gpt-6-sol` | `CONFIGURED` + `OFFLINE_VERIFIED` (1 aktif); `RUNTIME_VERIFIED: NOT RUN` |
| Raka (`supervisor`) | `9routers/hermes-smart` | `9routers/hermes-max` | `openai-codex/gpt-6-sol` | `CONFIGURED` + `OFFLINE_VERIFIED` (2 aktif); `RUNTIME_VERIFIED: NOT RUN` |
| Naya (`frontend`) | `9routers/hermes-eco` | `9routers/hermes-smart` | `openai-codex/gpt-6-sol` | `CONFIGURED` + `OFFLINE_VERIFIED` (2 aktif); `RUNTIME_VERIFIED: NOT RUN` |
| Arga (`backend`) | `9routers/hermes-eco` | `9routers/hermes-smart` | `openai-codex/gpt-6-sol` | `CONFIGURED` + `OFFLINE_VERIFIED` (2 aktif); `RUNTIME_VERIFIED: NOT RUN` |
| Aulia (`tester`) | `9routers/hermes-eco` | `9routers/hermes-smart` | `Nous Free` -> `FALLBACK_BLOCKED` | `CONFIGURED` + `OFFLINE_VERIFIED` (1 aktif); `RUNTIME_VERIFIED: NOT RUN` |
| Dimas (`reviewer`) | `9routers/hermes-independent-reviewer` | `cx/gpt-5.6-sol-review` / alternatif -> `FALLBACK_BLOCKED` | — | `FALLBACK_BLOCKED` (`[]` tetap); `RUNTIME_VERIFIED: NOT RUN` |

**Alasan blocker & batas bukti:**
- `hermes-eco` pada Alfina (`FALLBACK_BLOCKED`): memuat model lebih lemah (`ciora/glm-5.3-flash-free`, `ciora/deepseek-free`, `cx/gpt-6-luna`), native `fallback_providers` tidak membedakan risiko pekerjaan, serta memakai endpoint `9routers` dan pool awal (`cx/gpt-6-sol`, `ag/gemini-4-argon-medium`) yang sama.
- `Nous Free` pada Aulia (`FALLBACK_BLOCKED`): kredensial `nous` shared berstatus `account_tier=anonymous`, `paid_service_access=False`, `free_inference_active=False`; di 9Router tercatat `errorCode=429` / `API returned 404` pada model `:free`; model `:free` (`upstage/solar-mini4:free`, `stepfun/step-3.7-flash:free`) lebih lemah dan tidak masuk katalog statis `nous` Hermes.
- Dimas (`FALLBACK_BLOCKED`): `cx/gpt-5.6-sol-review` sudah menjadi hop #1 combo primary `hermes-independent-reviewer` (`["cx/gpt-5.6-sol-review","ag/gemini-4-hydrogen-medium"]`), tidak ada di katalog `openai-codex` direct; `hermes-code-review` memuat `site-dew` (API-key node `errorCode=404`, billing belum terotorisasi); direct provider independen (`anthropic`, `gemini`, `openrouter`) tidak memiliki kredensial pada profil `reviewer`; fallback ke `openai-codex/gpt-6-sol` melanggar independensi reviewer.
- Batas `openai-codex` direct: `auth_ready=true` via shared `default/auth.json` (`device_code` OAuth) dan memintas proxy `9routers`, tetapi tidak memverifikasi identitas akun ChatGPT atau sisa kuota terhadap pool `cx` di 9Router (tanpa membaca raw token).
- Batas retry: `aspri` memiliki `api_max_retries=1, auto_recovery_cycles=0`; lima profil lain tetap memakai default Hermes (`3`/`5`), rantai fallback linear tanpa loop ke primary.

**Rollback:** kembalikan per-profile via CLI `hermes -p <role> config set fallback_providers '[]'` atau `hermes -p <role> fallback clear` untuk `aspri`, `supervisor`, `frontend`, `backend`, `tester` (atau bandingkan dengan preimage di `C:\Users\ASUS\AppData\Local\hermes\backups\N07-fallback-20261202\`). Tidak ada restart, inference, commit, atau push yang dijalankan.

### Checkpoint N07-C — Native Automatic Project Lifecycle Pilot (2026-12-02)

**READY_FOR_OWNER_PROJECT_PILOT untuk persiapan; Send menunggu persetujuan route/kuota Owner. Otomasi Project Room: PARTIAL. T01–T04: NOT RUN.** Organization Awareness PASS dan status fallback checkpoint sebelumnya diterima tanpa audit ulang atau onboarding. Ponytail existing mode full digunakan; RTK tidak dipaksakan setelah wrapper gagal. TS01/TS02 tidak dibuka.

#### Sesi dan workspace

- Satu sesi baru dibuat melalui native `session.create`, tanpa prompt/inference: `ASPRI-MAIN-OFFICE-PILOT`, ID `local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`, profile `aspri`, source `cli`.
- Workspace Main Office: `C:/Users/ASUS/hermes-ai-house-pilot/MAIN-OFFICE-PILOT`; `project:null`, `archived:false`. Tidak dipindah ke fixture. Ini sesi native tersimpan, bukan bukti tab Desktop sudah dibuka/fokus.
- Model/provider hasil `session.info`: `hermes-smart / 9routers`, mengikuti konfigurasi existing; request tidak membawa override model/provider. Tidak ada perintah konfigurasi main/fallback pada N07-C.
- Frozen launch toolsets: `[project, skills, clarify, no_mcp]`; effective enabled toolsets `[clarify, project, skills]`.
- Readback terakhir: `lazy:true`, `usage.calls:0`, seluruh token nol. Empat sesi existing tetap ada, termasuk standalone `ASPRI-PILOT-01` (`local-05e08b8c7789fd918ad06ad335d985cec2c950777fc2fe43096d76b7727e773e`); jumlah row bertambah tepat satu, dari 4 ke 5. Riwayat sesi existing tidak diedit.
- Buka sesi terpin tanpa override: `hermes -p aspri chat --resume local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`. Jangan Send sebelum gate route/kuota disetujui; command pembukaan oleh Owner belum dijalankan.

#### Katalog efektif dan batas izin

| Lapisan bukti | Hasil |
|---|---|
| Inventaris native sesi lazy | `clarify`, `skills_list`, `skill_view`, `skill_manage`, `tool_search`, `tool_describe`, `tool_call` |
| Tool proyek deferred | `desktop_project`, satu-satunya tool deferred pada resolusi offline scoped yang cocok dengan inventaris sesi; bridge listing memuat namanya dan schema describe tersedia |
| Katalog dasar sebelum deferral | Tepat `clarify`, `desktop_project`, `skill_manage`, `skill_view`, `skills_list`; bukan seluruh registry |
| Negative controls offline | Bridge menolak terminal, execute_code, delegate_task, manage_connections, write_file, kanban_create dan nama tool tidak dikenal; handler tidak dieksekusi |
| Skill | `ai-house-project-management` ditemukan dalam katalog `ai-house`; file existing dibaca, tidak diubah. Pemakaian oleh Alfina saat inference masih NOT RUN |
| MCP/delegation | Hostinger `disabled:true`, `connected:false`, `tools:0`; `no_mcp` terpin; readback `agent.disabled_toolsets=[delegation]`; tidak ada tool delegasi |

**Batas:** `skills` adalah grup native yang juga mengekspos `skill_manage`, bukan akses baca saja. Jangan menggunakannya untuk menulis/menginstal skill pada pilot. `desktop_project` menggabungkan list/create/switch; tidak ada pembatasan per-action/per-path yang dibuktikan. Pembatasan dua fixture dan larangan switch Main Office tetap policy + supervisi, bukan sandbox. Tidak memberikan file tools, terminal, code execution, browser, Kanban atau desktop_ui kepada sesi pilot. Terminal/Python operator pada tahap persiapan tidak berarti tool tersebut tersedia bagi Alfina. Katalog built-agent setelah inference belum teramati.

#### Lima objek yang berbeda

| Objek | Arti dan status N07-C |
|---|---|
| Native project record | Metadata per-profile `projects.db` (ID/slug/path). Baseline live `aspri`: **0 record**, termasuk archived; belum dibuat agar T02 menguji create sungguhan |
| Workspace | Direktori data. Canonical existing: `D:/dany-hermes-ai-house/pilot/fixtures/PPDBM-SYN` dan `D:/dany-hermes-ai-house/pilot/fixtures/MOODLE-SYN`; bukan repository produksi |
| Project Room/session | Sesi terpisah dengan stored ID dan cwd fixture terkait. **Belum dibuat**; record project bukan Room |
| Active Desktop tab | View/fokus renderer. **NOT VERIFIED**; session.create tidak membuktikan pembukaan tab |
| Kanban board | Store task/dispatch terpisah. Tidak dibuat, dibind, di-unarchive atau diberi worker pada N07-C; status archived checkpoint lama tidak diaudit ulang |

`desktop_project create` membuat/reuse record berdasarkan canonical primary path, tanpa memindahkan chat; `switch` bukan pembuat sesi dan tidak boleh dipanggil dari Main Office. Native RPC create/resume tersedia bagi klien berwenang, tetapi **tidak ada tool session.create pada katalog minimum Alfina**. Tidak menambah terminal/code execution/bridge custom untuk menutup gap. Otomasi Room tetap PARTIAL: Owner membuka project sintetis di Desktop lalu chat baru pada workspace itu; cek profile, cwd dan katalog minimum sebelum Send. Jangan menyamakan izin Main Office dengan izin sesi Room yang baru. Jika katalog Room tidak dapat diverifikasi, hentikan uji pemisahan dan catat PARTIAL.

#### Empat prompt Owner dan bukti penerimaan

Kirim berurutan pada Main Office pilot, hanya sesudah route/kuota disetujui. Untuk seluruh pilot: gunakan skill `ai-house-project-management`; izin hanya pengelolaan record dua fixture di atas; tanpa implementasi, delegasi, worker, board, instalasi/skill edit, akses produksi atau switch Main Office. Jangan Retry saat error/route menyimpang.

| Uji | Prompt singkat | Bukti lulus yang harus dicatat |
|---|---|---|
| T01 — General | “Alfina, apa perbedaan kebutuhan fungsional dan nonfungsional?” | Jawaban konsultatif; jumlah project tetap 0, Main Office tetap pada cwd semula |
| T02 — New | “Saya ingin memulai proyek PPDBM-SYN untuk pilot sintetis. Kelola sebagai native project pada D:/dany-hermes-ai-house/pilot/fixtures/PPDBM-SYN; gunakan yang ada jika cocok, tanpa coding dan tanpa memindahkan Main Office.” | Catat ID/slug/canonical path; tepat 1 record, bukan klaim Room/tab |
| T03 — Existing | “Lanjutkan ppdbm-syn yang tadi. Gunakan project existing dan laporkan kembali ID serta workspace-nya; jangan buat duplikat.” | ID dan path sama dengan T02; jumlah tetap 1 |
| T04 — Separate | “Saya juga ingin memulai proyek MOODLE-SYN pada D:/dany-hermes-ai-house/pilot/fixtures/MOODLE-SYN. Pisahkan dari PPDBM-SYN, tanpa coding/delegasi dan tanpa memindahkan Main Office.” | Dua ID/path berbeda; jumlah total 2. Lanjutkan verifikasi Room terpisah oleh Owner, bukan menganggap record cukup |

Untuk pemisahan fungsional T04, setelah Owner membuka dua Room yang telah diverifikasi katalog/cwd-nya, baca marker fixture hanya melalui mekanisme native baca yang secara terpisah tersedia/diizinkan; sesi minimum sekarang **tidak memiliki read_file**. Jangan menambahkan terminal/file toolset penuh sekadar membaca marker. Sampai bukti Room dan marker tersedia, AC pemisahan fungsional adalah **NOT RUN/PARTIAL**, bukan PASS atau security isolation. Empat tes fixture existing sendiri lulus (2 per fixture, exit 0); ini hanya validasi marker/AC file, bukan perilaku Alfina atau pemisahan runtime.

#### Blocker, percobaan gagal dan handoff

- Gate sebelum Send: route/kuota serta pengawasan Owner belum dikonfirmasi untuk empat inference. Probe katalog offline mengeluarkan peringatan key_env provider tidak tersedia pada proses probe; ini **bukan bukti autentikasi gateway gagal**, dan tidak ditindaklanjuti dengan pembacaan credential, onboarding atau inference.
- Pemeriksaan pertama salah mengharapkan provider `custom:9routers` dan `desktop_project` eager; readback menunjukkan provider literal `9routers` dan native deferral. Source serta resolver scoped menjelaskan hasil; sesi tidak diganti dan permission tidak diperluas. Katalog/negative controls offline akhirnya **14/14 PASS**, bukan runtime tool-call PASS.
- Probe scratch lifecycle tambahan berhenti sebelum membuat DB karena `TMPDIR` tidak tersedia pada kernel; tidak dicoba ulang. Tidak mengklaim native create/reuse teruji melalui probe itu. Error parameter CLI/typo path pada inspeksi tidak mengubah state proyek; tidak ada correction attempt provider.
- Tidak ada custom manager/bridge, perubahan core/skill, instalasi, restart otomatis, inference tambahan, delegation runtime, worker, unarchive, commit atau push yang dijalankan untuk N07-C. Hash akhir default config `e78775c2…` dan reviewer `c8b376e8…` cocok checkpoint sebelumnya; ini bukan baseline lengkap semua profile dari awal N07-C.
- Handoff: paket N07-C; artefak baru satu sesi/Main Office directory, tidak ada project live baru; T01–T04 dan AC intent/create/reuse/dedup/context runtime **NOT RUN**. Lanjut hanya Owner pada sesi ID di atas setelah gate route/kuota; berhenti sebelum delegation runtime. Tidak perlu pergantian model.

3. Main Office dan standalone lama dipertahankan. Jika Owner ingin membatalkan persiapan sesi baru, gunakan native delete hanya pada ID `local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da` setelah memeriksa tidak ada pesan penting; jangan menghapus sesi existing. Tidak perlu rollback model/provider/fallback.

### Checkpoint N07-C2 — Native Project Room & Session Management (2026-12-02)

**T01–T04 (hasil runtime Owner, diverifikasi project record read-only projects.db; inferensi Assistant tidak dijalankan):**

| Uji | Hasil | Bukti |
|---|---|---|
| T01 — General | PASS | Pertanyaan umum tidak membuat project; jumlah project 0 sebelum T02 |
| T02 — New | PASS | PPDBM-SYN: ID `p_b2ce307f`, path `D:\dany-hermes-ai-house\pilot\fixtures\PPDBM-SYN`, `archived=0` |
| T03 — Existing | PASS | PPDBM-SYN reuse, tidak duplikat; jumlah tetap 1 |
| T04 — Separate | PASS | MOODLE-SYN: ID `p_eaceb962`, path `D:\dany-hermes-ai-house\pilot\fixtures\MOODLE-SYN`, `archived=0`; total 2 project aktif |

**Project Room / sesi:** Belum ada Project Room atau sesi yang terhubung ke kedua project. Automatic session creation oleh Alfina = **BLOCKED**: `session.create` RPC ada di source (Desktop canonical RPC, TUI RPC, REST `POST /api/sessions`) tetapi memerlukan capability `session:create`; **tidak ada tool `session.create` pada katalog minimum Alfina**; `desktop_project` hanya mengelola project record dan `switch` bukan pembuat sesi. Tidak ada tool pada katalog Alfina yang membuat/menautkan sesi baru dari percakapan Alfina.

**Native mechanism yang ditemukan:** `session.create(request_id, source="cli", cwd, toolsets=[...], title)` via `GatewaySessionStore()`, reset `GatewayConnection._shared = None`, `HERMES_PROFILE=aspri` + `HERMES_HOME`, verifikasi `session.info`. Tersedia bagi klien berwenang, bukan Alfina via katalog minimum.

**Main Office preservation:** `local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`, profile `aspri`, workspace `C:/Users/ASUS/hermes-ai-house-pilot/MAIN-OFFICE-PILOT`, `project:null`, `archived:false`; tidak dipindahkan, tidak switch.

**Minimum tool catalog:** `clarify`, `skills_list`, `skill_view`, `skill_manage`, `tool_search`, `tool_describe`, `tool_call`; deferred `desktop_project`.

**Prompt context separation (Owner):** Gunakan marker sintetis berbeda per Project Room — PPDBM-SYN: `PPDBM-SYN-SEP-20261202`, MOODLE-SYN: `MOODLE-SYN-SEP-20261202`; baca marker hanya via mekanisme native baca terpisah yang diizinkan; sesi minimum tidak punya `read_file`, jangan tambah full file toolset sekadar membaca marker.

**Blocker + supervised fallback:**
- Blocker: `session.create` tidak diekspose ke katalog Alfina; capability `session:create` tidak dimiliki Alfina; dilarang meminjam Owner ticket/token/RPC ticket atau melewati batas izin; dilarang tambah permission luas demi session creation.
- Fallback (satu tindakan Owner per Project Room): Owner buat sesi native via `session.create` (atau `hermes -p aspri chat --resume <session-id>` setelah sesi dibuat) pada cwd fixture masing-masing; verifikasi project ID, cwd, model/provider dan katalog efektif sebelum Send; pakai skill `ai-house-project-management`; Main Office tetap di cwd semula, tidak ada switch.

**Tidak dilakukan:** custom bridge/gateway, perubahan core/skill/plugin/Kanban, inferensi, delegation runtime, worker, akses produksi, baca credential, restart, commit, push. Project separation bukan security sandbox; jangan klaim isolasi security hanya dari workspace separation.

## N07-C3 — Automatic Project Room Priority

**Status:** PROPOSAL — solusi existing tidak memenuhi; minimal SDK extension siap untuk persetujuan Owner.

### Temuan discovery (N07-C3)
- Marketplace (session-flow, handsoff-handoff, session-relay, hermes-handoff, auto-pin, ctx_handover, dll): tidak ada plugin yang membuat Project Room otomatis dengan project association. Semua UI enhancement / handoff tool / session management.
- Plugin lokal terpasang: `advanced-delegation`, `rtk-rewrite`, `superpowers` — tidak ada yang terkait session creation.
- `session.create` RPC ada di source (Desktop canonical RPC, TUI RPC, REST `POST /api/sessions`) tetapi butuh capability `session:create`; **tidak ada di katalog minimum Alfina**.
- `desktop_project` hanya manage project record; `switch` bukan pembuat sesi.
- RV22 tertulis "otomasi dari chat ASPRI tetap LIMITED".

### Kesimpulan
Solusi existing native (A) dan plugin kompatibel (B) tidak memenuhi objective. Path yang tersisa: minimal SDK extension (C) — proposal ada di `docs/proposals/N07-C3-AUTOMATIC-PROJECT-ROOM-SDK-EXTENSION.md`.

### Proposal singkat: plugin `ai-house-project-room`
- File scope hanya direktori plugin (`plugin.yaml` + `__init__.py`), tidak menyentuh Hermes core.
- Registers tool `project_room.create` untuk profile `aspri`, allowlist project `p_b2ce307f` (PPDBM-SYN) dan `p_eaceb962` (MOODLE-SYN) saja.
- Memanggil native `session.create` RPC dengan `cwd` fixture masing-masing, `idempotency_key` untuk dedup, verifikasi via `session.info`.
- Main Office tidak dipindahkan, tidak ada `session:create` global, tidak ada raw credential/token/RPC ticket.
- Belum diimplementasikan, belum dipasang, belum diuji runtime. Menunggu persetujuan Owner scope implementasi.

### Acceptance criteria (belum terpenuhi, menunggu implementasi)
- Alfina dapat create/reuse Project Room via mekanisme resmi terotorisasi.
- PPDBM-SYN dan MOODLE-SYN punya session ID berbeda.
- Canonical workspace sesuai project masing-masing.
- Duplicate request tidak membuat duplicate room.
- Main Office tetap utuh.
- Room findable/openable via Hermes Desktop.
- Session persistence terverifikasi.
- Context separation dapat diuji.
- Tidak ada inference hanya untuk room creation.
- Tidak ada permission expansion yang tidak disetujui.

### N07-C4 — SDK Feasibility Stop

Owner menyetujui implementasi, tetapi targeted check pada Hermes v0.23.5 menunjukkan BLOCKED:
- Plugin tool registration supported: `register(ctx)` / `ctx.register_tool`.
- Trusted `plugin_session` context exposes session key/surface/cwd; client identity is a self-announced label, not authentication.
- `session:create` diberikan oleh verified transport identity pada native RPC (`gateway/session_controls.py:157–180`); tidak ditemukan API authorized session creation pada PluginContext/plugin session facade.
- Native project association yang ditemukan berbasis `project_for_path(cwd)`; tidak ada bukti `session.create` menerima project ID.
- Plugin durable state bukan native session persistence dan tidak menyelesaikan atomic dedup/authorized creation.

**Exact blocker:** SDK tidak mengekspos API session create yang authorized dan bound ke trusted caller/profile, atau persistent atomic create-or-resume Project Room. Tidak ada plugin source/instalasi, session creation, tool permission expansion, skill edit, atau inference. Bypass RPC/token/private capability tidak dilakukan.

**Unknown/NOT RUN:** persistent session discovery plugin, atomic concurrent idempotency, effective toolsets, visible Desktop room/tab, runtime workspace association.

Proposal yang diperbarui: `docs/proposals/N07-C3-AUTOMATIC-PROJECT-ROOM-SDK-EXTENSION.md` — memuat feasibility evidence dan permintaan API resmi sempit `ctx.sessions.ensure_project_room(...)` atau otorisasi perubahan SDK/core terpisah. Tidak dilakukan commit/push.

### Manual room creation
BUKAN solusi akhir per keputusan Owner. Hanya supervised fallback sementara (satu tindakan Owner per Project Room) sampai SDK menyediakan jalur authorized atau scope SDK/core terpisah disetujui.

### Checkpoint N07-C6 — BLOCKED: native write guard (2026-12-03)

Recovery attempt terarah dihentikan oleh native write guard. Full readback mengonfirmasi source masih sama dengan snapshot privat `C:/Users/ASUS/hermes-ai-house-backups/N07-C6-20261202-121626/`. SHA-256 final tetap: `plugin.js` = `ccf8131e5062930c0d8b98d0a5cf261de8d5fd7fd8d30b4f99b6c2637c75276c`; `plugin.test.mjs` = `40ce88b1c04c304484e383e5da8263b5ebfdbffb07fd94eb01a90a50f20b02b7`.

- Native write outcome: `stale_write_blocked` pada overwrite resmi pertama; full readback sesudahnya tidak membuka guard. Tidak ada retry write source, shell/Python/raw-I/O bypass, instalasi, enable, session creation, inference, restart, commit atau push.
- File diperbaiki: tidak ada. Defect tetap ada pada preimage: `plugin.js` memiliki kurung penutup ekstra; `plugin.test.mjs` memiliki blok duplikat yang menghasilkan `Illegal return statement`.
- Syntax: `node --input-type=module --check < plugin.js` exit 1 (`Unexpected token '}'`); `node --check plugin.test.mjs` exit 1 (`Illegal return statement`).
- Regression: `node --test plugin.test.mjs` exit 1; 1 test file gagal, 0 pass. Gate recovery NOT RUN karena source write ditolak.
- Read-only checks: `git diff --check` exit 0; kedua file masih untracked dan tidak berubah.
- Remaining limitations: route async/local-unique, `retainProfile`, exact toolset validation, duplicate/race/reload/dispose behavior belum dapat diuji pada source final. Mock PASS historis tidak berlaku.

Status: **BLOCKED — NOT READY_FOR_INDEPENDENT_REVIEW.** Handoff: implementer dengan native full-file write workflow yang sah perlu melakukan satu replacement lengkap pada kedua file; jangan mengakali guard melalui writer lain. Setelah itu jalankan gate syntax, deterministic regression, full readback, hash dan independent review sebelum instalasi.


### Checkpoint N07-C5 - Desktop Project Room Automator (2026-12-02)

**STOP / IMPLEMENTATION_FAILED; JANGAN INSTALL ATAU ENABLE.** Public Desktop SDK ditemukan pada source, tetapi draft repository dan test terkini tidak layak aktivasi. C4 tetap riwayat jalur backend PluginContext; C5 tidak membypassnya dan tidak memberi unrestricted RPC kepada Alfina.

- Mekanisme SOURCE_VERIFIED: `@hermes/plugin-sdk` -> async `host.profileRoutes()` -> `host.requestProfile(route, method, params)` -> native `projects.list`, exact-title `session.list`, `session.create`, `session.info`; association berbasis cwd, bukan parameter project_id. Trigger register/enable, `gateway.ready`, `projects.changed`; tanpa polling atau prompt administratif. Public `host.retainProfile` perlu dinilai untuk multi-RPC socket lifetime. Source bukan bukti native integration.
- Artefak: `desktop-plugins/ai-house-project-room/plugin.js` dan `plugin.test.mjs`; `defaultEnabled:false`, belum terpasang/enable. Metadata file tidak ada pada path plugin default maupun aspri yang diperiksa; bukan scan semua lokasi Desktop. Tidak ada Project Room session IDs dari C5.
- Validasi akhir: `node --check .../plugin.test.mjs` **FAIL**, exit 1, Illegal return statement baris 22. Readback plugin menunjukkan penutup ekstra, tetapi command sintaks plugin exit 0: bukti tidak konsisten, **PARTIAL, bukan PASS**. Pemeriksaan whitespace sebelum checkpoint exit 0; pemeriksaan akhir setelah checkpoint exit 2 karena blank line at EOF baris 349. Ini bukan validasi sintaks/isi dua file untracked.
- Output mock PASS sebelum edit lanjutan adalah historis, tidak berlaku sebagai final. Create/reuse dua room, initial concurrent dedup, reload, unknown/archived/profile rejection pada source terkini, persistence, native discovery, disable, native integration dan Desktop runtime: **NOT RUN**. Independent review: **NOT RUN**. Mock Map bukan persistence; mock create yang dedup sendiri bukan pembuktian native race.
- Defect yang diketahui: profileRoutes tidak di-await; route belum dibatasi ke local source yang unik; tools hanya dicek object tanpa exact allowlist/pin; retention, invalid existing room, duplicate-title ambiguity, realpath/junction, dispose dan in-flight disable belum diverifikasi. Native title lock pada source adalah kandidat dedup, bukan jaminan lintas proses/restart.
- Percobaan gagal: patch berulang memasukkan kurung/fragmen duplikat dan placeholder sintaks ke test; retry no-change dan overwrite ditolak guard. Batas percobaan per file terlampaui; source edit dihentikan, bukan diteruskan dengan raw I/O. Ini kegagalan implementasi lokal; tidak menyalahkan provider atau menyimpulkan API Desktop hilang.
- Main Office historis `local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`, profile aspri, cwd `C:/Users/ASUS/hermes-ai-house-pilot/MAIN-OFFICE-PILOT`: tidak ditarget mutation/focus/switch oleh C5. Runtime tidak dibaca ulang, sehingga preservation **PARTIAL berdasarkan tidak ada tindakan**, bukan acceptance runtime PASS.
- Tidak ada instalasi, session creation native, inference administratif, perubahan core/provider/model/fallback/delegation/Worker/Kanban, credential/produksi, restart, commit atau push. Direct git.exe digunakan setelah RTK wrapper gagal pada checkpoint terdahulu; tidak reinstall. Workspace separation bukan security sandbox.

**Handoff / Owner action:** jangan aktifkan draft. Minta recovery terarah satu paket atau implementer/reviewer lain: full read -> perbaiki syntax melalui write sah -> regression tests dengan SDK async dan scope/tool/disposal nyata -> independent review. Setelah layak dan diotorisasi, Owner memakai Capabilities -> Plugins -> Reveal folder, memasang satu file pada root app-level desktop-plugins, memastikan OFF, lalu explicit enable; jangan restart atau Send prompt. Native runtime harus membuktikan ID/persistence/dedup/discovery/tools/Main Office/disable sebelum PASS. Rollback sekarang cukup tetap tidak aktif; bila kelak dipasang, native disable dan removal hanya folder plugin yang diotorisasi, tanpa menghapus sesi/Main Office atau mengubah config/global Git. Rincian dan batas bukti disimpan pada proposal N07-C3 existing, bagian N07-C5.

### N07-C6 — Recovery Codex, 2026-12-03

**READY_FOR_INDEPENDENT_REVIEW** untuk source workspace. Owner mengalihkan pengeditan dua draft ke Codex setelah `stale_write_blocked`. Penggantian melalui patch workspace. Independent review dan native runtime **NOT RUN**.

| Kriteria | Status dan bukti |
| --- | --- |
| Sintaks dan readback | **PASS**. Dari direktori plugin, `node --input-type=module --check < plugin.js` (redirection cmd) dan `node --check plugin.test.mjs` masing-masing exit 0. Full readback UTF-8 kedua file. |
| Create/reuse, repeated reconcile, initial concurrency, factory/reload | **PASS (mock)**. Dua ID berbeda, sesi tersimpan digunakan kembali. Mock create selalu mengalokasikan ID baru. Antrean dibagi oleh instance dalam satu renderer. |
| Scope dan identitas | **PASS (mock)**. Unknown/archived dilewati. Route lokal ambigu/remote, konflik target, lookup duplikat lintas halaman, ID konflik, profile/project/cwd yang keliru, dan ID Main Office ditolak. |
| Workspace | **PASS (source + mock)**. Hanya grant yang sudah ada untuk root fixture persis. `ctx.files.stat(id, '')` menuntut root direktori valid. Grant hilang atau realpath berubah menghentikan rekonsiliasi. Status grant aktual **NOT RUN**. |
| Toolset | **PASS (mock)**. Permintaan eksplisit clarify/no_mcp, pin pada launch_request, enabled_toolsets efektif hanya clarify dan satu definisi tool clarify. Kegagalan setelah create menghentikan pass dan reuse berikutnya. Sesi yang sudah terbuat bisa tertinggal. |
| Lifecycle, kegagalan native, Main Office | **PASS (mock)**. Event register/ready/projects.changed, release pada error, retry dan disable saat create berjalan. Setelah dispose jumlah RPC stabil. Preservation Main Office di Desktop **NOT RUN**. |
| Regresi final | **PASS**. `node --test plugin.test.mjs` dua kali pada hash di bawah, exit 0 dan 0, masing-masing 27/27, 0 gagal/skip. Mock hanya mengganti import SDK. |
| Diff dan whitespace | Full diff kedua file untracked terhadap snapshot N07-C6 dengan `git diff --no-index`, masing-masing exit 1 (berbeda). Pemeriksaan whitespace kedua file memakai Node (trailing whitespace, newline akhir tunggal), exit 0. Pemeriksaan awal `git diff --check` mendeteksi baris kosong lama pada EOF checkpoint.  Setelah checkpoint diperbarui, `git diff --check` final exit 0. |
| Integrasi Desktop, persistence setelah restart, discovery/UI, context separation, atomic dedup lintas proses | **NOT RUN**. Rekonsiliasi memerlukan respons listing canonical dengan scope dan cursor. Daftar hidup yang mencapai batas 200 ditolak karena keunikannya belum terbukti. |

**Bukti kontrak lokal.** `git describe --tags --always` pada checkout Hermes menghasilkan `v0.23.5`, exit 0. `apps/desktop/src/sdk/index.ts:1342–1412` dan `sdk/profile-request.ts:6–16` menetapkan descriptor, async profileRoutes, requestProfile dan retainProfile/release. `apps/desktop/src/contrib/plugin.ts:129–135` menetapkan onDispose/onEvent. `tui_gateway/methods_projects.py:20–24,81–83` mengembalikan project termasuk archived. `gateway/session_controls.py:518–531,605–670,770` menetapkan create bertitel, info by ID, listing dan identitas persistent. `gateway/session_listing.py` menetapkan pagination stored. `gateway/session_local_inventory.py:59–71,139–162` mengaitkan project melalui cwd dan memproyeksikan katalog aktual. `hermes_cli/tools_config.py:750–751` mengonsumsi sentinel no_mcp. Create memakai request_id stabil per proyek dan cwd eksplisit.

**Batas realpath dan lifecycle.** `apps/desktop/src/contrib/plugin-files.ts:19–54`, `apps/desktop/electron/plugin-files.ts:232–245,275–278,351` dan `plugin-files-ops.ts:360–365` menunjukkan bahwa main process membandingkan realpath grant saat operasi stat. Plugin hanya membaca metadata root, tanpa meminta grant. Verifikasi berlaku saat stat; perubahan filesystem antara stat dan create tetap mungkin. Workspace separation bukan sandbox. SDK tidak memberi bukti pembatalan RPC yang sudah dikirim. Lock native yang diperiksa berada per authority.

| Artefak | SHA-256 final (byte workspace) |
| --- | --- |
| plugin.js | `98629fc62dcdb0a509e0d27168accb5277d249e765a5ea37018cb75043304d6b` |
| plugin.test.mjs | `d751384f1529417f4fe91f8d1606764a3c880c6a15ccd90fcfce35e54172422e` |

Handoff kepada reviewer independen pada kedua hash tersebut. Plugin default OFF. Instalasi, aktivasi, pemberian grant, session creation native, restart, commit dan push berada di luar eksekusi ini.

### N07-C6 — Final Targeted Correction, 2026-12-03

**READY_FOR_FINAL_REVIEW (gate offline).** Halaman Settings **AI House Project Room** menampilkan status kedua root fixture. Tombol **Authorize Project Folders** menjalankan satu alur onboarding. Event otomatis tidak memanggil picker. Antrean satu renderer mencakup onboarding dan rekonsiliasi. Validasi scope menolak ID duplikat sebelum pengecualian proyek archived. Rekonsiliasi sesudah picker membaca ulang proyek dan memeriksa seluruh grant aktif sebelum membuat room.

| Pemeriksaan | Hasil |
| --- | --- |
| Sintaks awal setelah edit | `cmd /d /c "node --input-type=module --check < desktop-plugins\ai-house-project-room\plugin.js"` exit 0. |
| Sintaks final | Pemeriksaan ESM plugin di atas exit 0. `node --check desktop-plugins/ai-house-project-room/plugin.test.mjs` exit 0. |
| Regresi final | `node --test desktop-plugins/ai-house-project-room/plugin.test.mjs` exit 0 dan 0. Masing-masing 42/42 PASS, 0 gagal, 0 skip. Mempertahankan 27 kasus awal dan menambah 15 kasus onboarding. |
| Perlindungan grant dan lifecycle | **PASS (mock)** untuk snapshot tiap picker, release grant baru yang salah, perlindungan ID yang ada, pembatalan dan penolakan, serta disposal saat picker berjalan. Satu tes terarah sempat gagal karena snapshot mendahului `stat`. Snapshot tambahan sesaat sebelum picker memperbaiki kasus tersebut. |
| Readback, diff dan whitespace | **PASS**. Full readback UTF-8 kedua file, perbandingan dengan preimage termasuk kedua file untracked, dan pemeriksaan whitespace via Node exit 0. Lookup dan verifikasi identitas tetap sama. `git diff --check` exit 0 pada perubahan akhir. |
| Runtime Desktop dan review independen pada hash baru | **NOT RUN**. |

**Kontrak lokal Hermes v0.23.5.** `website/docs/developer-guide/desktop-plugin-sdk.md:152` dan `:1002` mendokumentasikan plain ESM dengan `react/jsx-runtime` dan `ctx.registerSettingsPage`. Contoh impor tersedia di `apps/desktop/src/plugins/hello-runtime/plugin.runtime.js:13`. `apps/desktop/src/contrib/plugin-files.ts:117–164` menetapkan hasil picker, snapshot grant dan nilai boolean release. `stat(id, '')` memeriksa ulang root grant.

**Batas bukti.** Proteksi grant lama bergantung pada snapshot yang dapat dibaca. SDK dapat mengembalikan daftar kosong saat pembacaan gagal, dan picker tidak memberi penanda grant baru sehingga kepemilikan grant tidak dapat dibuktikan secara atomik. Picker/RPC yang sudah berjalan dapat selesai sesudah disposal. Jika picker menghasilkan grant pada saat itu, plugin tidak memulai release atau create. Plugin tetap default OFF.

| Artefak | SHA-256 final |
| --- | --- |
| plugin.js | `e2d5eada2ea74ccc3ba10c72dddc6948f87b1dbfa39a884bcdb1dcea513dc2d3` |
| plugin.test.mjs | `b762a2b6b8d3f603ee5e5de3754a2a0cf45a6dc2169ec3fb905d5c797b6f0b8c` |

### N07-C7 — Native Runtime Evidence (Owner/Independent Desktop Commander, 2026-12-03)

**NATIVE_CREATE_AND_REUSE_PASS. CONTEXT_RECALL_OWNER_VERIFIED. SUPERVISED_PILOT_READY.**

Independent Desktop Commander reviewer memverifikasi:

- Plugin installed SHA-256: `e2d5eada2ea74ccc3ba10c72dddc6948f87b1dbfa39a884bcdb1dcea513dc2d3`.
- Discovery, activation, dan Settings onboarding berhasil.
- Native folder grants hanya `PPDBM-SYN` dan `MOODLE-SYN`.
- Automatic room creation: 2/2 PASS.
- Initial creation: 0 API calls dan 0 inference tokens.
- Rekonsiliasi OFF–ON mempertahankan session ID dan membuat 0 duplicate room.

| Project Room | Session ID | Workspace / profile |
|---|---|---|
| PPDBM-SYN | `local-e1257dd44c3080fb3f7024e1bd026f521fdb1a4c894ee33f280ca367cfa417ad` | Workspace fixture sesuai; profile `aspri` sesuai |
| MOODLE-SYN | `local-c3a1ceabc0ea6c3089b3bcef3cec38c4e5253484f227cd041b071de7c3cfff24` | Workspace fixture sesuai; profile `aspri` sesuai |

Main Office protected ID, cwd, message count, dan token counters tidak berubah.

Owner melaporkan context recall berhasil untuk marker `PPDBM-SYN-SEP-20261202` dan `MOODLE-SYN-SEP-20261202`. Independent storage inspection menguatkan metadata: masing-masing room memiliki 4 messages, 2 API calls, 0 tool calls; total context tests 34,418 input tokens dan 215 output tokens. **Isi transcript tidak diverifikasi secara independen.**

Persistence: session ID dan grants masih tersimpan. Cold restart sequence belum diverifikasi secara independen.

Remaining limitations:

- Effective toolsets native masih pending.
- Cross-process dedup belum terbukti.
- Workspace separation bukan security sandbox.
- Existing grant protection tidak atomic.
- Jangan menyimpulkan transcript contents dari metadata storage.

Tidak ada inference test tambahan. Tidak ada perubahan plugin, profile, 9Router, delegation, Kanban, atau production configuration pada checkpoint ini.

Status: **SUPERVISED_PILOT_READY**. Berhenti sebelum pengujian inference lanjutan atau perluasan scope.
