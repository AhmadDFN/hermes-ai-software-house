# Independent review — Phase 0 | 1 Desember 2026

**Verdict: CONDITIONAL GO hanya untuk P04 (isolasi dan kapasitas), setelah syarat masuk di §10 dipenuhi dan Owner memberi izin terpisah. NO-GO untuk worker otonom, trafik provider, dan klaim hard budget cap.** Review ini bukan persetujuan eksekusi. P04 tidak dimulai.

## 1. Ringkasan eksekutif

Ada dua koreksi yang mengubah keputusan. Pertama, Hermes mempunyai execution middleware yang bisa tidak meneruskan panggilan utama. Dalam probe offline, keputusan deny menghasilkan **0** panggilan terminal; exception dari guard sebelum delegasi justru menghasilkan **1** panggilan. Jadi ADR 003 salah tentang tidak adanya wrapper, tetapi benar bahwa guard universal yang fail-closed belum terbukti. Kedua, ledger menerima reservasi USD 0,15 lalu mencatat settlement USD 1,20 pada scope ber-cap USD 1,00. Ini contoh terukur mengapa tes concurrency hijau bukan bukti batas biaya.

Bukti positif: source checkout cocok dengan tag; keempat snapshot DB cocok dengan checksum dan lolos pemeriksaan SQLite. Enam tes pilot yang aman lulus ulang. P01–P03 **tidak** lulus menyeluruh. Tidak ada bukti kejadian tagihan berlebih atau kebocoran aktual; temuan risiko merujuk pada apa yang belum dilindungi.

## 2. Metode dan batas

Dibaca: enam dokumen handoff, lima ADR, kedua matriks, evidence, fixture, runner dan modul tes, Master Design §5.2.5–§6 dan Implementation Plan P01–P06. Source Hermes dirujuk relatif terhadap checkout `a428f5344f777ccafe389c79d5b09384abef1437`; referensi `pilot/` dan `docs/` relatif terhadap repo project. Inspeksi source, probe unit, mock HTTP dan integrasi nyata dipisahkan. Tidak ada subagent, instalasi, akun baru, provider call, penyesuaian policy aktif atau restore ke live Hermes. Tidak memeriksa isi percakapan atau memory. Pemrosesan DB backup hanya digest dan `quick_check`.

Sembilan JSON evidence/fixture/result berhasil diparse. Enam tes asli dijalankan via Python venv 3.12 di salinan scratch, bukan lewat main runner; `unittest` result aktual menentukan exit. Environment minimal, proxy dimatikan, Python audit hook membatasi bind/connect/resolusi ke `127.0.0.1` dan melarang child process untuk kode tes yang sudah diinspeksi. Exit 0, 6 tes OK, dua koneksi lokal. Batas harness terinspeksi ini **bukan** firewall worker. Tes ketujuh tidak dijalankan utuh: `test_native_contract.py:test_config_no_fallback`:58–62 membaca seluruh config aktif dan `test_kanban_schema_has_lease_and_override`:66–75 membuka live DB, bukan fixture read-only. Tidak menimpa evidence implementer. Riwayatnya tetap 7/7; hasil independen bukan 7/7.

## 3. P01–P03: acceptance dan evidence

| Paket / criterion | Status | Apa yang terbukti / belum terbukti |
|---|---|---|
| P01: source, adapter, plugin | PASS untuk inventory | Git tag `v0.23.5`, SHA di atas, porcelain kosong; 38 direktori adapter cocok sebagai himpunan, bukan 38 route aktif. 16 path source ada termasuk `config_defaults.py`. SHA RTK `4c5f8a5`, Superpowers `22f0b46` cocok dengan evidence. RTK pinned dan dapat fails-open; Superpowers unpinned. Pin atau eksistensi bukan bukti aktivasi, keamanan binary, atau kompatibilitas. |
| P01: runtime dan config efektif | PARTIAL | Bukti `hermes --version` adalah identitas CLI; identitas payload proses Desktop/gateway tidak dibuktikan hanya oleh string CLI. `baseline.json:39,62,70` memberi label runtime/OBSERVED terlalu kuat. Nilai di `config_defaults.py` adalah DEFAULT; dampak `None` kondisional; override efektif UNKNOWN. CPU/RAM lama PARTIAL. Klaim model implementer merupakan provenance yang dilaporkan, bukan pengukuran independen. |
| P01: instruksi dan integritas | PASS untuk keberadaan AGENTS.md saat review; PARTIAL untuk integritas menyeluruh | Penulisan melalui tool resmi berhasil; file root 2.436 byte tersedia. Dokumen tidak ada saat P01 pertama dinyatakan PASS. Git clean membuktikan checkout, bukan semua config/DB/plugin aktif tak pernah berubah. Tidak melegitimasi gate yang terlewati. |
| P02: snapshot DB, restore, akses | PASS untuk digest DB dan kesehatan snapshot; PARTIAL untuk restore keseluruhan | Lihat §8. Restore terpisah dan integrity_check adalah bukti historis; reviewer tidak mengulang restore data pribadi. |
| P02: pilot dan proteksi Git | PARTIAL | `pyvenv.cfg` 3.12.2, system site packages false; venv dapat menjalankan tes. Fixture sintetis, tidak memerlukan key. Venv bukan isolasi identitas/network. `.gitignore` melindungi sejumlah artefak namun juga menyembunyikan manifest evidence. |
| P03: ADR, kontrak, trace | PARTIAL | ADR/matriks tersedia; tidak ada trace lintas worker→route→physical attempt→settlement→protected completion. Mock policy/ledger dan source inspection bukan runtime Hermes. Lihat §5. |

## 4. Temuan menurut prioritas

| ID / tingkat | Lokasi dan bukti | Dampak | Rekomendasi |
|---|---|---|---|
| C1 Critical bila route berbayar diaktifkan | `docs/adr/003-gateway.md:24,50–55`; `agent/turn_api_call.py:93–145` (`perform_api_call`), `hermes_cli/middleware.py:162–216` (`_run_execution_chain`), `agent/auxiliary_client.py:2614–2648,2657–2682`. Probe deny=0 send, exception=1. Dispatch-level reservation tidak berada pada semua attempt. | Budget/killswitch bisa tidak diterapkan pada physical request, termasuk aux dan jalur di proses lain. | Deny-by-default di batas transport/credential yang dikelola terpisah. Native wrapper boleh sebagai lapisan awal. Route tanpa verifikasi tetap mati. |
| H1 High | `pilot/tests/budget_ledger.py:37–80` (`reserve`, `settle`), `policy_block.py:21–65` (`Policy.check`, `run_policy_test`). Probe: cap task 1,00, reserve 0,15 sukses, settlement 1,20 diterima; tabel spent memuat satu baris 1,20. Policy pengirim tidak memanggil ledger. | Reservasi bukan batas maksimal dan satu request tidak mendebit seluruh scope. | Estimasi upper bound dengan output limit, transaksi semua scope, identitas akun/route, rekonsiliasi konservatif. Uji di batas pengiriman, bukan dua unit terpisah. |
| H2 High | `pilot/tests/run_all.py:58–69,127–137` (`test_atomic_reservation_concurrent`, entry point). `exit=False`, hasil unittest tidak dipakai, jumlah total hanya daftar yang menambahkan PASS. Log implementasi juga pernah menunjukkan `FAILED` dengan ringkasan JSON `failed:0`. | Gate bisa hijau palsu, bahkan sebelum cleanup tes selesai. | Ambil status dari TestResult setelah teardown, rekam semua kasus/error/skip, exit nonzero; sediakan negative control. |
| H3 High | `docs/adr/005-review.md:14,19–20`; `hermes_cli/kanban_db.py:2640–2690,3259–3309` (`complete_task`, `request_review`). Run ownership dan parent-check tersedia; completion tidak selalu mensyaratkan status review. `request_review` dapat mengganti assignee pada kartu yang sama. | Satu kartu QA dan satu dispatcher tidak dengan sendirinya membuat persetujuan independen; hasil implementer bisa disalahartikan sebagai final. | Pisahkan `implementation done` dari `verified`; hanya identitas gate boleh menutup QA final, bind SHA + versi tes + reviewer. Uji penolakan self-approval dan pembukaan ulang. |
| H4 High untuk keputusan pemulihan | `docs/evidence/backup-manifest.json:11,39`, `hermes_cli/subcommands/backup.py:16–35` (`build_backup_parser`), `hermes_cli/backup.py:493` (`run_backup`). Klaim “tidak ada hermes backup” terbantah oleh parser dan implementasi. Quick mencakup `.env`/auth; backup pilot sendiri memuat state dan memories. | Memilih prosedur native atas asumsi salah dapat menyalin credential; menganggap backup saat ini non-sensitif atau mampu disaster recovery penuh tidak didukung. | Pertahankan metode terbatas; klasifikasikan private, jangan menjalankan full/quick tanpa scope baru, jangan publish. Dokumentasikan recovery yang benar-benar bisa dijamin. |
| Medium | `pilot/tests/test_network_policy.py:16–33` hanya memeriksa prefix URL/nama env; `test_native_contract.py:58–75` menyentuh file live. `git check-ignore -v` menunjukkan `.gitignore:23:*backup*` juga menyembunyikan `docs/evidence/backup-manifest.json`. | Fixture bukan bukti penolakan egress; manifest bisa hilang dari handoff Git. | Harness terisolasi, sanitized config + board disposable; bedakan manifest publik dari data backup privat. |
| Medium | `docs/reports/PHASE-0-COMPLETION-REPORT.md:92–96` menggeser P04 ke profiles dan ledger. `IMPLEMENTATION-PLAN.md:144–164`: P04 isolasi/kapasitas; P05 kontrol/approval; P06 gateway/ledger. | Pekerjaan keamanan bisa terlewat. | Pakai dependency asli dan pisahkan gate masuk P04 dari kriteria keluar P04. |
| Low | `DECISIONS.md` memakai D14 untuk dua keputusan; status ADR dan register berbeda. | Persetujuan sulit ditelusuri. | Pisahkan ID, revisi ADR dan cap waktu keputusan. Jangan mengubah catatan persetujuan Owner secara retroaktif. |

## 5. Coverage 16 skenario P03

Status menilai **skenario yang diminta**, bukan apakah ada kolom atau nama fungsi. PARTIAL = hanya sebagian kontrak/branch yang didemonstrasikan. Tidak ada real integration provider. OAuth mock bisa dibuat tanpa entitlement; jangan menyebut ketiadaan A2 sebagai alasan melewatkan kontrak fake.

| # | Skenario | Status | Bukti / yang masih kurang |
|---|---|---|---|
| 1 | Model override per task | NOT RUN | Kolom dan echo model HTTP ada; tidak dispatch kartu dengan override. |
| 2 | Role profile dispatch | NOT RUN | Fixture assignee, tidak ada pemilihan profile oleh dispatcher. |
| 3 | Task dependency | NOT RUN | Source parent-check; DAG sintetis tidak dieksekusi. |
| 4 | Review dispatch | NOT RUN | Flag/default dan CLI; tidak ada transisi worker→reviewer. |
| 5 | Lifecycle event | NOT RUN | Tabel/hook, tidak ada event tertangkap setelah transaksi. |
| 6 | Claim & execution lease | NOT RUN | Nama kolom; owner, expiry, reclaim tidak diuji. |
| 7 | Primary LLM interception | PARTIAL | Probe execution chain asli + registry/terminal palsu; bukan panggilan penuh agent loop. |
| 8 | Streaming interception | NOT RUN | Branch source terlihat; mock mengirim JSON tunggal, bukan SSE/cancel. |
| 9 | Retry interception | NOT RUN | Loop source; tidak ada dua attempt bertanda dan dihitung. |
| 10 | Fallback interception | NOT RUN | Route fixture bukan fault injection atau bukti guard pada provider kedua. |
| 11 | Auxiliary interception | NOT RUN | Source sync/async berbeda; tidak ada trace attempt mock aux. |
| 12 | OAuth adapter contract | NOT RUN | Responses vs app-server dianalisis statis; integrasi entitlement/billing nyata BLOCKED oleh scope. |
| 13 | Correlation ID | NOT RUN | Ada argumen `api_request_id`, tidak ada bukti ID terikat ke network attempt dan ledger. |
| 14 | Policy memblokir sebelum send | PARTIAL | Mock HTTP terpisah: satu dikirim, dua ditolak; probe wrapper dapat short-circuit. Tidak meliputi aplikasi nyata, ledger, kegagalan guard, semua route. |
| 15 | Duplicate event/dispatch | NOT RUN | Primary key budget bukan deduplikasi event/claim; tidak ada replay dispatcher. |
| 16 | Protected review & downstream | NOT RUN | Ada parent-check statis; tidak ada uji penolakan identitas yang salah dan downstream tertahan. |

## 6. Native middleware: ikuti callback sampai pengiriman

- **Registrasi publik:** `hermes_cli/plugins_context.py:803–826`, `register_middleware(kind, callback)`. Request middleware dan execution middleware adalah dua kontrak. Tidak perlu patch core untuk memasang wrapper di lingkungan yang kelak diotorisasi.
- **Observer:** `agent/turn_api_request.py:_fire_pre_api_request_hook:62–112` mengabaikan return dan exception. `agent/turn_response_intake.py:_fire_post_api_request_hook:66–113` sesudah response; berguna untuk usage, terlambat untuk authorization. `agent/auxiliary_hooks.py:214–268` membungkus observabilitas, bukan deny gate. Jangan log payload atau prompt mentah untuk mendapatkan ID.
- **Transform:** `hermes_cli/middleware.py:88–99`, dipanggil dari `agent/turn_api_request.py:162–177`: rewrite kwargs; exception diteruskan sebagai request tanpa transform. Tidak ada bukti fail-closed di sini.
- **Execution:** `conversation_loop.py:1563` → `turn_api_call.py:72–145` → `run_llm_execution_middleware` → `_run_execution_chain`. Terminal callback melakukan preflight Codex Responses lalu streaming atau non-stream. Callback boleh mengembalikan hasil tanpa `next_call`; tidak ada middleware → terminal dijalankan. `next_call` single-use per frame, bukan dedup lintas retry. Exception downstream dipropagasi; exception middleware sebelum next dilaporkan lalu chain dilanjutkan; error setelah next sukses mengembalikan hasil yang sudah ada tanpa resend. Jangan menggunakan `raise` dari policy sebagai mekanisme deny. Penolakan terstruktur harus menghentikan turn tanpa memicu retry/fallback baru.
- **Probe:** modul `middleware.py` asli dipanggil di interpreter lokal dengan modul registry/signature adapter sintetis; tidak memuat plugin aktif. Terminal spy: tanpa callback=1; callback return DENY=0; guard exception sebelum next=1; exception setelah next sukses=1. Bukan integrasi discovery, transport, billing atau stream.
- **Tools:** `agent/tool_executor.py:_run_agent_tool_execution_middleware:770–845` membungkus `_authorized_dispatch`; `model_tools.py:880–891` memiliki dispatch yang sudah dikelola dan opsi skip wrapper. Ini wrapper aksi tool, bukan jaminan semua operasi jaringan di dalam tool.
- **Retry/fallback/aux:** main turn menerapkan wrapper pada entry attempt; `turn_api_call.py:113–124` membawa role/retry metadata. Jangan samakan satu call luar dengan satu request fisik SDK. `side_question_request.py:157–175` kembali lewat jalur utama. Sebaliknya `auxiliary_client.py:_relay_sync_completion:2614–2654` dan `_relay_async_completion:2657–2687` dapat memanggil callback langsung atau lewat relay dan hook aux; bukan bukti universal `llm_execution`. SDK streaming dan non-stream memiliki call site sendiri (`auxiliary_client.py:6918–6940,7133–7174`).
- **OAuth:** mode `codex_responses` di callback utama berbeda dari `conversation_loop.py:1594–1610` → `codex_runtime.py:run_codex_app_server_turn:794`, di mana proses terpisah memiliki turn; auth refresh dan attempt internal tidak otomatis tercatat di wrapper. Native proxy `hermes_cli/proxy/server.py:1–5` menambahkan credential dan meneruskan body, tidak memungut reservasi. OAuth autonomous tetap OFF sampai adapter ekuivalen terbukti; tidak ada login/test live.

## 7. BudgetLedger dan security boundary

`budget_ledger.py:21–80`: `BEGIN IMMEDIATE` masuk sebelum SUM, cek dan INSERT; ini melindungi keputusan satu transaksi SQLite. `threading.Lock` satu instance ikut menserialkan semua thread, sehingga 6 accepted / 394 rejected dari 400 bukan bukti cross-process crash safety. `run_concurrent:84+` menginisialisasi `errors` tanpa menaikkannya; test concurrent bahkan mengizinkan 7 accepted. Tes sekuensial terpisah mengharapkan tepat 6. SHA-256 modul yang diperiksa: `9740f9fc033802ccfa40798829e557cea759ec1f27f8dafdb39b193d8099ffe6`.

Probe sintetis: duplicate `reserve` pada ID sama menghasilkan `IntegrityError`, bukan replay keputusan lama. Duplikasi `settle` setelah sukses tidak menggandakan spent pada probe (satu baris), tetapi selisih amount pada replay tidak divalidasi; ID tak dikenal diabaikan. Scope hanya string jenis (`task`, dll.), bukan ID project/task/account dan bukan cek seluruh hierarki dalam satu transaksi. `REAL` dengan epsilon bukan fixed-point; tidak ada validasi amount non-negatif/finite, price snapshot, currency conversion atau shared subscription quota. Fungsi policy mengestimasi input+output sederhana, rate default untuk model tak dikenal, dan tidak mengikat output maksimum ke request yang dikirim.

Tidak ada release/expiry atau recovery protocol untuk reservasi tersangkut. Timeout SQLite 30 detik bukan deadline provider. Kegagalan sebelum send, timeout ambigu setelah upstream menerima request, streaming cancel, actual melebihi estimasi, dan usage tak diketahui memerlukan state yang berbeda; jangan membebaskan reservasi hanya karena timeout. Lock/unavailable dapat melempar exception, bukan jaminan sistem berhenti mengirim. `Policy.check` dan ledger tidak membentuk satu boundary. Tidak ada klaim money-safe pada hasil ini.

Target: service identitas terpisah menjadi satu-satunya pemegang credential dan pemilik retry. Worker hanya dapat memanggil endpoint lokal/remote yang diotorisasi; pembatasan egress/DNS/loopback juga berlaku untuk subprocess dan tools dari luar worker. Ledger menolak dispatch sebelum grant single-use untuk attempt, mencatat send/unknown/settle idempoten, mempertahankan hold saat ambiguous; crash setelah send direkonsiliasi. Ketiadaan guard/store/price/kuota atau aktivasi kill switch berarti **tidak ada send**, termasuk route langganan. Pengujian menggunakan canary dan fake provider, bukan credential asli. Exact hard cap tidak boleh dijanjikan jika upstream tidak memberi upper bound yang bisa ditegakkan.

## 8. P02: keamanan backup dan recoverability

Snapshot lokal di luar Git: `C:/Users/ASUS/hermes-ai-house-backups/p02-20261201-120335`. Digest SHA-256 manifest eksternal saat review: `049d806a02c77de64bd0961b8fc3731ac95908e3ade2d1d2afbb25722b0378ab` (fingerprint, bukan tanda tangan). SHA-256 ulang cocok untuk `state.db`, `kanban.db`, `projects.db`, `cron/executions.db`, dan `SOUL.md`. Keempat DB dibuka `mode=ro&immutable=1`; `PRAGMA quick_check` = `ok` semuanya. Hitungan file skills/plugins/memories cocok; manifest folder hanya count/size, bukan per-file checksum. Online backup merupakan snapshot konsisten **per DB**, bukan transaksi serentak lintas empat DB dan pohon file. Bukti historis restore memeriksa hash salinan terhadap backup; tidak membuktikan layanan utuh bisa start atau private memory bebas secret.

ACL NTFS dicek via `icacls` pada root backup, `db/state.db` dan direktori `memories`: diwarisi oleh user, SYSTEM, Administrators; tidak terlihat grant Everyone/Users pada sampel itu. Seluruh descendant, enkripsi at rest, off-device disaster recovery dan perlindungan terhadap program yang berjalan sebagai user yang sama **UNKNOWN**, bukan PASS. Jangan mengubah ACL tanpa izin. `config.yaml`, `auth.json`, `.env`, `vault`, `gateway-connections.json` tidak ada di root snapshot sebagaimana dinyatakan. Config native snapshots di host yang sama bukan pengganti off-device restore. Tidak membaca isi memory/session. Kebijakan retensi ada di NEXT-STEPS; penghapusan/restore live tetap memerlukan Owner. Simpan manifest sanitized terpisah yang bisa diverifikasi di Git, tanpa membuka data privat.

## 9. Rekomendasi keputusan

| Kandidat | Penilaian review |
|---|---|
| A — native middleware + protected boundary | Bukan sekadar observer. Pilihan ringan untuk atribusi, reservasi awal dan short-circuit di main turn. Reuse adapter/streaming native mengurangi maintenance; tidak cukup sendirian saat plugin gagal/absen, jalur aux atau app-server berbeda. |
| B — LiteLLM + reservation service | Mungkin berguna jika mengurangi pekerjaan adapter multi-provider; belum diuji. Versi/fitur/lisensi, database yang diperlukan, billing currency, deployment, Codex OAuth dan coverage auxiliary **UNKNOWN**. Jangan anggap gratis, tanpa DB, atau kompatibel SQLite. Bukan alasan untuk memasang dependency saat review. |
| C — minimal protected gateway | Layak sebagai pilihan Owner jika benar-benar menjadi batas transport dan identitas; bukan pemeriksaan di Supervisor. Cost engineering terbesar: parity Gemini/Anthropic/custom, SSE/cancel, reconnect, OAuth serta settlement. Jangan reimplementasi adapter yang native sudah tangani; nonaktifkan route yang tidak kompatibel. |

**D10:** pertahankan C sebagai arah yang dipilih Owner; gunakan A di jalur yang terbukti, bukan dua router. Tunda klaim bahwa C sudah enforce. Satu router/ledger: subscription-aware memilih allowance terverifikasi, reserve cash dan quota terpisah, GLM First jika setara dan ekonomis, Junior First untuk eksekusi. Outage/limit → fallback otomatis hanya ke route yang sudah diotorisasi pada tier sesuai; failback setelah reset/health + cooldown untuk mencegah flapping; jangan gambarkan ini sebagai eskalasi kompetensi. Tiada paid fallback atau pembelian otomatis tanpa cap Owner.

**D11:** downstream QA dapat diterima secara prinsip. Done kartu dev membuka QA saja; semua consumer/merge menunggu kartu QA protected untuk SHA yang tepat. Matikan alur same-card duplikat pada pekerjaan itu. **ADR 004:** pertahankan native DAG dan tepat satu dispatcher berwenang per board, bukan satu dispatcher untuk setiap role pada DB yang sama. **D14:** konfirmasi Owner atas arah desain dicatat sebagai konteks, bukan tanda verifikasi teknis. Tahan ratifikasi teknis ADR 003–005 hingga koreksi dan bukti penolakan tersedia.

## 10. Gate berikut — bedakan prasyarat masuk dan hasil P04

Sebelum memulai P04: (1) Owner menentukan target sandbox, lokasi data, batas A1 dan rollback tanpa menyentuh instalasi aktif; (2) akui pengecualian recovery dan klasifikasi privat P02; (3) tandai status Phase 0 PARTIAL, perbaiki gate tes/coverage dan daftar klaim ADR yang ditarik, atau catat pengecualian eksplisit di register keputusan; (4) rencana P04 tetap satu worker sintetis, tanpa credential/provider/paid fallback. A2/A3 tidak diperlukan untuk review atau desain sandbox offline dan belum diberikan. P02+A1 adalah dependency formal P04; tidak tepat mensyaratkan ledger P06 selesai sebelum isolasi P04 dirancang.

Sebelum keluar P04 atau memberi worker akses: bukti pembatasan egress, filesystem, identity, quota resource dan canary serta stop-on-failure, sesuai `IMPLEMENTATION-PLAN.md:144–150`. Sebelum P05/P06 dinyatakan lulus: repeatable trace ID dan deny/no-send per attempt, registry absensi/error/lock, replay/settlement/late usage, reviewer independen dan recovery. Jangan memajukan pilot real atau paid smoke.

## 11. Model dan efisiensi

Untuk review ini: sesi Codex independen dengan model reasoning aktif; tidak memakai GLM implementer untuk menilai hasilnya sendiri. P04: program host untuk inventaris/capacity, GLM Flash hanya untuk pekerjaan rutin pada route yang kelak diotorisasi, reviewer senior berbeda untuk isolasi. P05: implementer ekonomis untuk schema/test deterministik; reviewer reasoning senior untuk otorisasi/replay. P06: reasoning senior untuk invariant transaksi dan failure paths; verification independen oleh reviewer berbeda, fault tests deterministik sebagai penentu lulus. Tidak perlu model premium untuk hash/JSON; tidak ada klaim tingkat harga, entitlement, atau ukuran token aktual. Bila route tidak tersedia, stop/handoff, jangan ganti provider otomatis.

## 12. Penutupan

**CONDITIONAL GO untuk P04 terbatas setelah gate masuk; tidak ada persetujuan eksekusi tersirat.** P01 PARTIAL, P02 PARTIAL, P03 PARTIAL. Hasil review tidak mengubah core, konfigurasi, implementasi pilot atau ADR asli. Laporan ini adalah koreksi atas klaim PASS, bukan perbaikan implementasi atau izin untuk production.
