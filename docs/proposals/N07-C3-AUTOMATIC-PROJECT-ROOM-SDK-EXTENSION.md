# N07-C3 — Proposal Minimal Hermes SDK Extension: Automatic Project Room

Status terkini N07-C5 (2026-12-02): STOP / IMPLEMENTATION_FAILED. Jalur public Desktop SDK ditemukan pada source, tetapi implementasi dan test saat ini tidak layak dipasang. Tidak ada instalasi, enable, Project Room baru, atau verifikasi runtime. Catatan C3/C4 di bawah dipertahankan sebagai riwayat backend-plugin yang tidak dipilih, bukan desain implementasi aktif.

## N07-C6 — Recovery dihentikan sebelum perubahan source

Snapshot kedua draft: `C:/Users/ASUS/hermes-ai-house-backups/N07-C6-20261202-121626/` (pembandingan byte cocok). Native write pertama untuk `plugin.js` ditolak oleh stale-read guard; tidak dicoba ulang dan `plugin.test.mjs` tidak ditulis. Gate 1–3 NOT RUN; belum siap untuk independent review. Tidak ada instalasi atau aktivasi. Detail hash di checkpoint N07-B.

## N07-C5 - Desktop Project Room Automator / Structured Handoff (historis)

### Scope dan mekanisme SDK

- Owner mengizinkan evaluasi dan implementasi terbatas untuk dua fixture sintetis: `aspri / p_b2ce307f / PPDBM-SYN` dan `aspri / p_eaceb962 / MOODLE-SYN`. Alfina tetap menggunakan `desktop_project`; tidak ada tool RPC baru bagi Alfina.
- SOURCE_VERIFIED, bukan Desktop runtime: plugin satu file ESM mengimpor `host` dari `@hermes/plugin-sdk`; public `host.request` adalah pintu gateway milik Desktop. Public `host.requestProfile(route, method, params)` dapat merutekan request tanpa memindahkan foreground (`apps/desktop/src/sdk/index.ts:1340-1384`). `host.profileRoutes()` adalah ASYNC dan harus ditunggu; descriptor mengikat connection/profile, bukan sekadar nama.
- Jalur yang dievaluasi: public Desktop host -> `projects.list` -> exact-title `session.list` -> `session.create` jika belum ada -> `session.info`. Authority adalah aplikasi Desktop Owner melalui transport native, bukan authority backend PluginContext atau pesan AI. Keberadaan API bukan bukti izin/koneksi hidup sudah diuji.
- Association melalui native `project_for_path(cwd)`, bukan parameter `project_id` pada create. Event yang dipilih: register/enable, `gateway.ready`, `projects.changed`; tidak ada polling atau inference administratif. Pengiriman event lintas profile belum diuji.
- Public `host.retainProfile(...)` tersedia untuk rangkaian RPC sesi; source SDK memperingatkan bahwa lease per-call dapat menutup socket di antara create dan info (`sdk/index.ts:1401-1422`). Kebutuhan ini belum ditangani draft.
- Kontrak source titled-create menserialisasi resolve/create/title dengan `_titled_create_lock` (`gateway/session_controls.py:518-564`). Ini bukti source untuk owner tersebut, bukan constraint database global atau bukti persistensi lintas restart.
- Referensi: dua developer guide resmi `desktop-plugin-sdk` dan `programmatic-integration`, serta salinan lokal pada `website/docs/developer-guide/`. Fetch via `web_extract` gagal karena backend search-only; halaman resmi kemudian berhasil dibuka melalui web reader (bukan DOM automation). Reference Session Flow tidak diperiksa ulang pada tahap akhir; tidak mengulang marketplace atau backend PluginContext.

### Artefak dan status instalasi

- Draft repository: `desktop-plugins/ai-house-project-room/plugin.js` dan `plugin.test.mjs`. Jangan install atau enable draft ini.
- Export menyatakan `defaultEnabled: false`. Belum ada penanganan disposal/cancellation in-flight yang terbukti.
- Metadata targeted menunjukkan file plugin tidak ada pada dua path yang diperiksa: `C:/Users/ASUS/AppData/Local/hermes/desktop-plugins/ai-house-project-room/plugin.js` dan `.../profiles/aspri/desktop-plugins/ai-house-project-room/plugin.js`. Ini bukan scan seluruh komputer atau attestation runtime Desktop.
- Tidak ada session ID Project Room dari C5. Nama yang ditargetkan tetap `PPDBM-SYN — Alfina` dan `MOODLE-SYN — Alfina`.

### Hasil validasi dan batas bukti

| Kriteria | Status terkini | Bukti / batas |
|---|---|---|
| Sintaks test | FAIL | `node --check .../plugin.test.mjs` exit 1, `SyntaxError: Illegal return statement` pada baris 22 |
| Sintaks plugin | PARTIAL / INCONSISTENT | Readback berakhir dengan kurung penutup ekstra; command Node melaporkan exit 0. Perbedaan bukti belum diselesaikan, bukan PASS |
| Create PPDBM-SYN / MOODLE-SYN | NOT RUN pada source terkini | Pernah ada output mock PASS sebelum edit lanjutan; tidak berlaku sebagai hasil final |
| Reuse / reload | NOT RUN pada source terkini | Mock terdahulu hanya menyimpan Map pada proses, bukan persistence native |
| Concurrent dedup | NOT RUN pada source terkini | Mock create sudah dedup sendiri; tidak membuktikan race pertama atau native concurrency |
| Unknown/archived/profile rejection | NOT RUN pada source terkini | Ada assertion terdahulu, tetapi harness sekarang gagal parse dan route contract tidak cocok |
| Main Office preservation | PARTIAL | Tidak ada pemanggilan mutation sesi/fokus/cwd oleh operator C5; keadaan runtime tidak dibaca ulang |
| Session persistence / native Desktop discovery | NOT RUN | Tidak ada create/list/info hidup melalui Desktop plugin |
| Tanpa inference administratif | PARTIAL | Source tidak memanggil prompt/model; tidak ada inference administratif dijalankan dalam C5; runtime plugin belum diuji |
| Disable menghentikan automation | NOT RUN | Disposal/unsubscribe dan operasi in-flight belum diuji |
| Native integration / Desktop runtime / independent review | NOT RUN | Tidak boleh mengganti bukti ini dengan mock |
| Whitespace dokumentasi akhir | FAIL | Setelah checkpoint ditambah, `git.exe diff --check -- docs/reports/N07-B-MINIMUM-RUNTIME-VALIDATION.md` exit 2: blank line at EOF baris 349; hasil exit 0 sebelumnya tidak berlaku sebagai validasi akhir |

### Kegagalan implementasi dan risiko yang harus ditutup

1. Beberapa patch lanjutan menambahkan kurung penutup/fragmen duplikat dan pernah memasukkan literal `...` pada fungsi test. Literal telah diubah, tetapi fragmen duplikat masih terlihat. Beberapa retry melaporkan no-change, dan percobaan full overwrite ditolak write guard; penolakan tidak dibypass. Output lint yang menyebut pre-existing error bukan pembebasan tanggung jawab terhadap edit sesi ini.
2. Draft memanggil `routeForAspri(sdk.profileRoutes())` tanpa `await`, sedangkan SDK nyata mengembalikan Promise; mock sinkron menutupi bug. Reconciliation belum runnable terhadap kontrak nyata.
3. Pemilihan route belum memaksa satu local source yang diotorisasi; fallback nama `aspri` dapat ambigu antar-connection. Scope lokal, targetProfile, archive boolean, project ID, path dan association harus fail-closed pada setiap reconcile. Normalisasi string saat ini bukan realpath/junction validation.
4. `info.tools` hanya diperiksa berbentuk object, bahkan `{}` diterima; tidak ada exact effective-tool allowlist atau pin minimum `toolsets` pada create. Ini belum memenuhi batas izin. Jangan mewariskan roster GUI luas atau menambah permission demi lolos tes.
5. Belum ada validasi existing session sebelum reuse, duplicate-title ambiguity, durable visibility sesudah create, socket retention, atau pembatalan kelanjutan setelah disable. Jangan memperbaiki invalid existing room dengan otomatis membuat sesi lain.
6. Batas sekitar tiga percobaan pada berkas yang sama sudah terlampaui. Perubahan source dihentikan; tidak melakukan percobaan keempat lagi. Ini kegagalan proses implementasi lokal, bukan provider failure atau bukti SDK tidak mendukung.

### Main Office dan permission boundary

Main Office historis tetap menjadi objek yang harus dipertahankan: `local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`, profile `aspri`, cwd `C:/Users/ASUS/hermes-ai-house-pilot/MAIN-OFFICE-PILOT`. Tidak ada switch, focus, resume, perubahan sesi, atau inference administratif terhadapnya dari implementasi C5; keadaan hidup tidak diverifikasi ulang. Desktop plugin memiliki authority aplikasi, bukan sandbox; workspace separation bukan security isolation.

Tidak ada perubahan Hermes core, provider/model/fallback, delegation permission, Worker/Kanban, credential, produksi, restart, commit atau push. RTK wrapper gagal pada checkpoint terdahulu; direct `git.exe` dipakai, tanpa reinstall.

### Next safe action, aktivasi dan rollback

- Sekarang: JANGAN SALIN / ENABLE plugin. Owner perlu mengotorisasi satu recovery terarah atau menyerahkan handoff ke implementer/reviewer lain; model yang lebih kuat tidak otomatis diperlukan atau dipilih.
- Recovery: mulai dari full read kedua berkas dan kontrak SDK relevan; perbaiki syntax satu kali melalui full write yang sah setelah read, lalu test-first untuk async routes, local-source scope, tool policy, initial concurrency, reload persistence dan disable mid-flight. Gunakan hanya fixture/mock tanpa egress. Lakukan independent review sebelum menyatakan layak aktivasi. Jangan ulang audit backend/marketplace.
- Hanya setelah recovery dan review: Owner membuka native Capabilities -> Plugins -> Reveal folder pada aplikasi Desktop yang dipakai, memastikan root app-level `$HERMES_HOME/desktop-plugins`, menaruh `ai-house-project-room/plugin.js` yang sudah lulus review, memastikan default OFF, lalu mengaktifkan AI House Project Room secara eksplisit. Jika entry belum muncul, gunakan palette Reload desktop plugins, bukan restart otomatis. Tindakan ini belum dilakukan dan bukan instruksi mengaktifkan draft sekarang.
- Setelah enable yang diotorisasi: verifikasi ID/profile/cwd/project/tools dua room, native list sesudah reload, concurrent initial create, Main Office dan disable; jangan Send prompt. Catat session IDs hanya dari respons native nyata. Bila hasil ambigu, disable dan STOP, tanpa retry create otomatis.
- Rollback saat ini: tidak ada instalasi/runtime yang perlu dipulihkan; biarkan draft tidak aktif. Jika kelak dipasang, native disable dahulu; hapus hanya folder plugin yang baru dipasang dengan izin. Jangan menghapus sesi/Main Office, reset Git, restore config global, atau menganggap disable membatalkan RPC yang sudah dikirim. Penghapusan room adalah keputusan terpisah berdasar ID terverifikasi.

## Riwayat N07-C3/C4 - bukan instruksi instalasi aktif

## N07-C4 — Targeted SDK Feasibility / Stop Record

### Temuan terverifikasi dari source SDK lokal

- Hermes checkout: v0.23.5, baseline N05 `a428f5344f777ccafe389c79d5b09384abef1437`.
- Plugin tool registration didukung melalui `register(ctx)` dan `ctx.register_tool(name, toolset, schema, handler)` (`hermes_cli/plugins.py`, `hermes_cli/plugins_context.py:281–319`).
- Trusted session context tersedia saat turn melalui `plugin_session.session_key()`, `session_surface()`, `session_source()`, `session_cwd()`. `turn_client()` dan `session_client()` secara eksplisit adalah label yang diumumkan client, bukan authentication (`hermes_cli/plugin_session.py:17–52,116–126`). Profile aktif plugin (`ctx.profile_name`) bersumber dari `HERMES_HOME`, bukan caller per-turn.
- Session creation native yang ditemukan adalah `AuthorityConnection` RPC; `session:create` diberikan hanya oleh verified transport identity (`gateway/session_controls.py:157–180`). Tidak ditemukan API pada PluginContext/plugin session facade untuk membuat sesi melalui authority caller yang sama. Plugin tool handler berjalan sebagai kode plugin dengan registered callback, bukan sebagai transport principal.
- Karena itu tidak ada bukti bahwa plugin dapat memperoleh `session:create` secara sah. Memanggil private `AuthorityConnection`, membuat RPC connection sendiri, memakai token/ticket, atau memberi capability plugin-wide akan melewati/ memperluas boundary yang diizinkan. Tidak dilakukan.
- Project association native terlihat dari `project_for_path(cwd)` pada `tools/project_tools.py:105–125`; laporan N05 menyatakan create biasa tidak menyimpan `project_id`, association melalui workspace. Tidak ada bukti `session.create` menerima project ID. Hasil yang dapat diklaim hanya workspace-derived association, bila nanti diverifikasi.
- Plugin state facade tersedia untuk JSON durable plugin state (`PluginContext.state`), tetapi itu bukan native session persistence/association dan bukan pengganti untuk authoritative concurrent-safe dedup lintas create. Tidak digunakan sebagai solusi karena tidak dapat mengatasi jalur create yang hilang.

### Verdict

**BLOCKED — exact missing capability:** SDK/plugin host tidak mengekspos API session creation yang authorized dan bound ke trusted caller/profile, juga tidak mengekspos persistent session lookup/create-or-resume dengan idempotency atomik untuk Project Room. Source `session.create` RPC sendiri bukan bukti plugin berhak memanggilnya. Tidak membuat plugin source, tidak memasang/enable plugin, tidak memodifikasi skill, tidak membuat sesi, tidak menjalankan inference. Owner approval tidak mengizinkan bypass capability boundary.

**Belum diuji / UNKNOWN:** persistent session discovery untuk plugin, atomic idempotency lintas concurrent requests, effective toolset assignment, visible Desktop room/tab, serta runtime project association. Tidak mengklaim PASS.

### Next safe action

Minta upstream SDK menyediakan API resmi plugin-scoped dengan capability sempit, misalnya `ctx.sessions.ensure_project_room(project_id, ...)`, yang mengikat caller profile/session dari host trusted context, memvalidasi permission Owner dan project scope, memakai native persisted session store + atomic idempotency, serta mengembalikan `session_id` dan workspace-derived association. Alternatifnya, Owner dapat menyetujui perubahan SDK/core secara terpisah; di luar scope C4 dan tidak dilakukan.

## 1. Masalah

Alfina (profile `aspri`) harus dapat membuat atau menggunakan kembali Project Room otomatis, terhubung ke project ID, tanpa memindahkan Main Office.

Temuan discovery (N07-C3):
- `session.create` RPC tersedia di source (Desktop canonical RPC, TUI RPC, REST `POST /api/sessions`) tetapi memerlukan capability `session:create` yang **tidak ada di katalog minimum Alfina**.
- Tidak ada plugin di marketplace (session-flow, handsoff-handoff, session-relay, hermes-handoff, auto-pin, ctx_handover, dll) yang menyediakan automatic session creation dengan project association.
- Plugin lokal terpasang hanya `advanced-delegation`, `rtk-rewrite`, `superpowers` — tidak ada yang terkait session creation.
- `desktop_project` hanya mengelola project record (list/create/switch); `switch` bukan pembuat sesi.
- RV22 (Project-Based Session Organization) tertulis OWNER_APPROVED dengan catatan "otomasi dari chat ASPRI tetap LIMITED".

Kesimpulan: solusi existing native (A) dan plugin kompatibel (B) tidak memenuhi objective. Perlu minimal SDK extension (C).

## 2. Solusi: Plugin `ai-house-project-room`

Minimal Hermes SDK extension yang menangani **project room lifecycle saja**. Tidak ada custom gateway, custom database, scheduler, control plane, atau patch Hermes core.

### File scope (hanya direktori plugin)

```
HERMES_HOME/plugins/ai-house-project-room/
  plugin.yaml      manifest plugin
  __init__.py      gateway half: tool handler memanggil native session.create RPC
```

Tidak ada desktop half (session.create adalah gateway RPC). Tidak menyentuh `apps/`, `gateway/` core, skills, SOUL.md, Kanban, atau config utama.

### plugin.yaml

```yaml
name: ai-house-project-room
label: AI House Project Room
kind: standalone
version: "0.1.0"
author: Hermes AI House
requires_hermes: ">=0.23.5"
description: >
  Project-scoped create/reuse Project Room untuk profile aspri.
  Registers tool `project_room.create` yang memanggil native `session.create`
  RPC dengan project scope terbatas pada allowlist PPDBM-SYN dan MOODLE-SYN.
provides_tools:
  - project_room.create
provides_hooks: []
```

### Permission model

- Tool `project_room.create` hanya tersedia untuk profile `aspri` (Alfina).
- Allowlist project ID: `p_b2ce307f` (PPDBM-SYN), `p_eaceb962` (MOODLE-SYN) saja. Pilot allowlist hanya dua project ini.
- Tidak memberdayakan `session:create` secara global pada seluruh agent.
- Tidak ada raw credential, Owner token, RPC ticket, atau arbitrary shell execution sebagai jalan pintas.
- Main Office preservation: tool menolak jika cwd adalah Main Office workspace atau jika hasilnya akan switch dari Main Office.

### Contract tool `project_room.create`

Input:
- `project_id`: string, harus dalam allowlist
- `profile_id`: string, harus `aspri`
- `canonical_workspace`: string, path fixture yang cocok dengan project_id
- `title`: string, menurut naming convention ("PPDBM-SYN — Alfina" / "MOODLE-SYN — Alfina")
- `idempotency_key`: string, format `{project_id}:project-room` untuk dedup

Logic deterministik (tanpa inference untuk operasi administratif):

1. Validasi `project_id` dalam allowlist; tolak jika tidak.
2. Validasi `canonical_workspace` cocok dengan `project_id` (PPDBM-SYN → fixture PPDBM-SYN; MOODLE-SYN → fixture MOODLE-SYN).
3. Cari Project Room existing melalui `idempotency_key` / project association (resolve-or-create).
4. Jika ada: reuse session ID yang tersimpan, status `reused`.
5. Jika belum ada: panggil native `session.create` RPC (`cwd=canonical_workspace`, `title`, `source="cli"`, toolsets minimum authorized), status `created`.
6. Verifikasi `session.info`: project association, cwd, model/provider, effective toolsets.
7. Return: `project_id`, `session_id`, `canonical_workspace`, `status`.

### Room lifecycle sesuai objective

| Langkah | Aksi |
|---|---|
| Detect project intent | Dari input `project_id` |
| Resolve existing project ID | Validasi allowlist |
| Create project only if missing | Tidak diperlukan (keduanya sudah ada di projects.db) |
| Resolve canonical workspace | Validasi path fixture |
| Find existing Project Room | Cek via `idempotency_key` / `session.list` |
| Reuse existing room jika tersedia | Return stored `session_id` |
| Create native session jika belum tersedia | Panggil `session.create` RPC |
| Associate session dengan project | Melalui native `session.create` + verifikasi `session.info` |
| Verify profile, cwd, project association, effective toolsets | `session.info` |
| Return project ID dan session ID | Output tool |
| Preserve Main Office | Tidak ada switch dari Main Office |

## 3. Acceptance Criteria

- Alfina dapat meminta create/reuse Project Room melalui mekanisme resmi yang terotorisasi.
- PPDBM-SYN dan MOODLE-SYN memiliki session ID berbeda.
- Canonical workspace sesuai project masing-masing.
- Duplicate requests tidak membuat duplicate room (idempotency_key).
- Main Office tetap utuh (`local-a5f5a538d4bc7c57a49fb0b2f30df4fb2c376f4c0f1562199412f2b5f25a18da`).
- Room dapat ditemukan dan dibuka via Hermes Desktop (`hermes -p aspri chat --resume <session-id>`).
- Session persistence terverifikasi (`session.info`).
- Context separation dapat diuji (marker sintetis berbeda per Project Room).
- Tidak ada inference hanya untuk room creation.
- Tidak ada permission expansion yang tidak disetujui (project-scoped, allowlist only).

## 4. Blokir / Belum Terbukti

- Plugin belum terpasang (perlu instalasi setelah review dan native approval Owner).
- Runtime behavior `session.create` melalui plugin belum dieksekusi (OFFLINE_VERIFIED paling banyak; RUNTIME_VERIFIED belum).
- Owner perlu menyetujui scope implementasi sebelum plugin diimplementasikan dan dipasang.
- Tidak ada commit/push (dilarang dalam constraint tugas ini).

## 5. Naming Convention

- Main Office: `Alfina — Main Office` (session ID existing dipertahankan)
- Project Room PPDBM-SYN: `PPDBM-SYN — Alfina`
- Project Room MOODLE-SYN: `MOODLE-SYN — Alfina`
- Working session berikutnya (saat dibutuhkan): `[Project] — [Role] — [Topik]`

Jangan membuat seluruh working session sebelum dibutuhkan. Gunakan ID native dan canonical path untuk identifikasi, bukan judul saja.
