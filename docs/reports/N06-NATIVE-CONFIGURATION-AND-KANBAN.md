# N06 — Native Configuration, Delegation & Kanban

Konfigurasi non-secret enam profile organisasi diterapkan via `hermes -p <role> config set`. Board pilot `ai-house-pilot` dibuat kosong. Tidak ada worker, provider smoke, task READY, atau aktivasi runtime.

## Status legend

CONFIGURED = tertulis di config.yaml per-profile; OFFLINE_VERIFIED = dibaca kembali dan cocok; SOURCE_VERIFIED = schema cocok dengan source code; RUNTIME_VERIFIED = dieksekusi pada runtime aktual; BLOCKED = prasyarat tidak terpenuhi; NOT RUN = tidak dieksekusi.

## 1. Konfigurasi per-profile yang diterapkan

Semua nilai OFFLINE_VERIFIED (dibaca kembali dari config.yaml). Tidak ada nilai secret yang dicetak.

### Pengaturan umum keenam profile

| Key | Nilai | Status |
|---|---|---|
| delegation.max_concurrent_children | 1 | OFFLINE_VERIFIED |
| delegation.max_iterations | 12 (sebelumnya 30) | OFFLINE_VERIFIED |
| delegation.reasoning_effort | medium | OFFLINE_VERIFIED |
| delegation.child_timeout_seconds | 300 (sebelumnya default 0) | OFFLINE_VERIFIED |
| delegation.max_spawn_depth | 1 | OFFLINE_VERIFIED |
| delegation.orchestrator_enabled | false | OFFLINE_VERIFIED |
| delegation.inherit_mcp_toolsets | false | OFFLINE_VERIFIED |
| moa.enabled | false | OFFLINE_VERIFIED |
| mcp_servers.hostinger.enabled | false | OFFLINE_VERIFIED |
| kanban.auto_decompose | false | OFFLINE_VERIFIED |
| kanban.auto_subscribe_on_create | false | OFFLINE_VERIFIED |

### Per-profile

| Profile | model.default | model.provider | delegation.backend | Khusus |
|---|---|---|---|---|
| aspri | gpt-6.2-sol | openai-codex | profile_routes | backends.profile_routes: default=supervisor, profiles=[{name: supervisor, description: "Konsultasi teknis sementara"}]; kanban.max_in_progress=2, dispatch_in_gateway=true, failure_limit=2 |
| supervisor | gpt-6.2-sol | openai-codex | default | kanban.max_in_progress=2, dispatch_in_gateway=true, failure_limit=2; review_dispatch=false |
| frontend | glm-5.3-flash | custom:tamsroute | default | — |
| backend | glm-5.3-flash | custom:tamsroute | default | — |
| tester | glm-5.3-flash | custom:tamsroute | default | — |
| reviewer | gpt-6.2-sol | openai-codex | default | review_dispatch=false |

Default profile tidak diubah.

### ASPRI profile_routes detail

```yaml
delegation:
  backend: profile_routes
  backends:
    profile_routes:
      default: supervisor
      profiles:
        - name: supervisor
          description: Konsultasi teknis sementara
```

SOURCE_VERIFIED: schema cocok dengan `plugins/advanced-delegation/profile_routes.py:1-19,104-117`. `route_task` menerima `tasks[].profile=supervisor`; tanpa profile, default route `supervisor` dipakai; tanpa keduanya, parent route. Parameter enum hanya berisi `supervisor`.

## 2. Yang BLOCKED atau NOT RUN

| Item | Status | Alasan |
|---|---|---|
| profile_routes runtime activation | NOT RUN | `hermes -p aspri delegation config --show` tidak mendukung flag `-p`; delegation CLI terdaftar hanya pada default profile. Konfigurasi file OFFLINE_VERIFIED. Runtime activation membutuhkan smoke N07. |
| Tool allowlist efektif untuk child | BLOCKED | `inherit_mcp_toolsets: false` + `mcp_servers.hostinger.enabled: false` mengurangi risiko, tetapi TIDAK menolak Hostinger secara teknis jika child mewarisi parent tools tanpa subset eksplisit. Pembatasan efektif memerlukan `toolsets=[...]` eksplisit pada setiap `delegate_task` call — parameter runtime, bukan config. Tidak ada native config key untuk default toolset subset delegation. |
| Protected completion enforcement | LIMITED | `review_dispatch=false` memilih downstream QA card sebagai satu-satunya mekanisme review. Binding hak penutupan kartu oleh reviewer masih policy, bukan hard enforcement. |
| Hard budget cap | NOT RUN | Tidak ada native hard budget enforcement. `child_timeout_seconds=300` membatasi inaktivitas child, bukan tagihan. |
| Project-board association | NOT RUN | `kanban.db` punya kolom `project_id` dan `workspace_path` pada tabel tasks, tetapi `desktop_project link` ke board belum dieksekusi. Interface source ada di `tools/project_tools.py:198` dan `tools/kanban_tools.py:134`. |
| Worker spawn | NOT RUN | Board kosong, 0 tasks. Dispatcher gateway aktif tetapi tidak ada READY/running task. |

## 3. Effective delegation backend

- ASPRI: `profile_routes` (CONFIGURED, OFFLINE_VERIFIED). Plugin advanced-delegation v1.2.0 terdaftar. Default delegation CLI (`hermes delegation config --show`) pada default profile menunjukkan "Default" — ini adalah default profile, bukan ASPRI. Tidak ada cara CLI untuk memverifikasi profile_routes pada profile ASPRI tanpa runtime.
- Supervisor, FE, BE, Tester, Reviewer: `default` (CONFIGURED, OFFLINE_VERIFIED). Child menggunakan `delegation.model`/`delegation.provider` jika dipin, jika tidak parent route.

`delegation.backend` bersifat per-profile: dibaca dari config.yaml profile saat sesi dibangun. Mengubah config tidak mengubah sesi yang sedang berjalan; perlu `/reset` atau sesi baru.

## 4. Tool allowlist dan MCP restriction evidence

| Kontrol | Status | Bukti |
|---|---|---|
| Hostinger MCP disabled per-profile | OFFLINE_VERIFIED | `mcp_servers.hostinger.enabled: false` pada keenam profile config.yaml |
| inherit_mcp_toolsets = false | OFFLINE_VERIFIED | Keenam profile |
| Hostinger MCP masih aktif pada default | CONFIGURED (default, tidak diubah) | `mcp_servers.hostinger.enabled: true` pada default config.yaml; tidak diubah karena default profile di luar scope |
| Efektifitas pembatasan child | BLOCKED | `delegate_task` tanpa `toolsets` eksplisit mewarisi SEMUA parent tools. `inherit_mcp_toolsets: false` hanya menghapus MCP dari subset yang dipersempit, bukan dari set yang diwariskan. Source: `tools/delegate_tool_toolsets.py:98-123`. |

Rekomendasi untuk N07: setiap `delegate_task` dari ASPRI harus menyertakan `toolsets=["web","search","file","skills","todo","clarify"]` (atau subset yang sesuai) secara eksplisit. Jangan berikan `terminal`, `browser`, `delegation`, `kanban`, atau MCP ke child konsultasi. Verifikasi resolved toolset child sebelum dispatch.

## 5. Kanban pilot board dan dispatcher status

| Item | Nilai | Status |
|---|---|---|
| Board slug | ai-house-pilot | CONFIGURED |
| Board name | Ai House Pilot | CONFIGURED |
| Board DB | `C:\Users\ASUS\AppData\Local\hermes\kanban\boards\ai-house-pilot\kanban.db` (118784 bytes) | OFFLINE_VERIFIED |
| Tabel | tasks, task_links, task_comments, task_attachments, task_events, task_runs, kanban_notify_subs, sqlite_sequence | OFFLINE_VERIFIED |
| Task count | 0 | OFFLINE_VERIFIED |
| max_in_progress | 2 (supervisor, aspri) | OFFLINE_VERIFIED |
| dispatch_in_gateway | true (supervisor, aspri) | OFFLINE_VERIFIED |
| failure_limit | 2 (supervisor, aspri) | OFFLINE_VERIFIED |
| auto_decompose | false (keenam profile) | OFFLINE_VERIFIED |
| review_dispatch | false (supervisor, reviewer) | OFFLINE_VERIFIED |
| Dispatcher aktif | NOT RUN | Gateway running pada keenam profile per `hermes profile list`; dispatcher tick tiap 60 detik; 0 task = tidak ada dispatch. Status aman untuk pilot kosong. |

Board tidak di-switch ke current (masih pada `default`). Gunakan `hermes kanban boards switch ai-house-pilot` saat siap.

## 6. Model override mechanism

Syntax lokal (SOURCE_VERIFIED: `hermes_cli/kanban_parser.py:251-259`):

```
hermes kanban --board ai-house-pilot assign <task_id> <profile>
hermes kanban --board ai-house-pilot set-model <task_id> <model> --provider <provider>
```

Model bersifat positional, bukan `--model`. Clear: `set-model <task_id> none`. Berlaku pada dispatch berikut, bukan proses yang sedang berjalan.

Tier kandidat (dari konfigurasi aktual, bukan ranking teruji):

| Tier | Model | Provider | Catatan |
|---|---|---|---|
| Junior | glm-5.3-flash | custom:tamsroute | Default FE/BE/Tester |
| Senior | glm-5.3, glm-5.2, deepseek-v4-pro | custom:tamsroute | Escalation via set-model |
| Professional | gpt-6.2-sol | openai-codex | Default ASPRI/Supervisor/Reviewer |

Tidak wajib mulai dari Junior. ASPRI/Supervisor memilih entry tier berdasarkan total biaya, kompleksitas, risiko dan urgency. Provider limit/outage → tunggu atau route alternatif sah, bukan competency failure.

## 7. Quality gate dan escalation workflow

Satu mekanisme review: downstream QA card. `review_dispatch=false` pada supervisor dan reviewer menonaktifkan auto-review-dispatch same-card.

Logical workflow (policy, bukan hard enforcement):
1. Project Brief → Planning (assignee: supervisor)
2. Implementation (assignee: frontend/backend, model+provider dipin)
3. Testing (assignee: tester, dependency pada implementation)
4. Independent Review (assignee: reviewer, dependency pada testing)
5. Verified Completion (consumer card bergantung pada QA card, bukan DONE developer)

Completion evidence: project ID, task ID, acceptance criteria, artifact revision/commit SHA, test version, test results, reviewer identity, review decision. Binding enforcement: LIMITED (policy + supervised completion, bukan hard gate).

Escalation: Junior gagal teknis tanpa progres → bukti + feedback + budget kumulatif → retry Senior. Senior gagal → Professional setelah klasifikasi dan otorisasi. Professional gagal tanpa kemajuan → STOP. Failure budget berlaku kumulatif lintas tier/provider (policy, bukan hard enforcement). `kanban.failure_limit=2` membatasi consecutive spawn failures.

## 8. Offline verification results

| Verifikasi | Metode | Hasil |
|---|---|---|
| Config keys recognized | `hermes -p <role> config set` exit 0 untuk seluruh 50 perintah | PASS |
| Profile config parse | `yaml.safe_load` pada keenam config.yaml | PASS — valid YAML |
| Effective backend | Baca config.yaml: aspri=profile_routes, lainnya=default | PASS |
| Plugin availability | Plugin enabled per N01; `hermes delegation config --show` pada default menunjukkan "Default" | PASS (default profile) |
| Role identity dan skill paths | `hermes profile list` menunjukkan keenam profile; skill paths diverifikasi N04 | PASS |
| MoA disabled | `moa.enabled: false` pada keenam config.yaml | PASS |
| MCP restrictions | `mcp_servers.hostinger.enabled: false` pada keenam config.yaml | PASS (config level) |
| Board configuration | `hermes kanban boards` menunjukkan ai-house-pilot; stats menunjukkan 0 task | PASS |
| Model override syntax | `hermes kanban set-model --help` dan source `kanban_parser.py:251-259` | PASS (source) |
| Rollback integrity | Snapshot 19 file, hash terverifikasi, restore-test tidak dijalankan | PASS (integrity) |
| Gateway/dispatcher status | `hermes profile list`: keenam profile "running"; board 0 task | PASS (safe) |
| Default profile unchanged | Default config.yaml mtime dan hash tidak diperiksa ulang; tidak ada `hermes -p default config set` dijalankan | PASS (no changes made) |

Tidak ada runtime check yang memanggil provider, menjalankan worker, atau mengubah sesi aktif.

## 9. Rollback information

Snapshot: `backups/N06-before-20261201-190639.zip`
SHA-256: `5df974fa3ef1cb949b1062963d05653c...` (16 char prefix)
Entri: 19 file (6× config.yaml + SOUL.md + profile.yaml + default kanban.db)
6 file config.yaml berubah; SOUL.md dan profile.yaml tidak berubah.

Prosedur rollback dengan izin:
1. Hentikan edit dan simpan perubahan post-N06 jika ada
2. Verifikasi hash arsip: `sha256sum backups/N06-before-20261201-190639.zip`
3. Ekstrak ke staging terpisah (bukan langsung ke Hermes home)
4. Petakan `hermes/profiles/<role>/config.yaml` dari arsip ke `C:\Users\ASUS\AppData\Local\hermes\profiles\<role>\config.yaml`
5. Bandingkan hash setiap file
6. Hapus board `ai-house-pilot`: `hermes kanban boards rm ai-house-pilot` (dengan persetujuan)
7. Jangan menyentuh default profile, credential, atau DB

Rollback tidak dijalankan. Snapshot hanya untuk baseline sebelum N06.

## 10. Remaining blockers

| ID | Blocker | Severity | Status |
|---|---|---|---|
| B-13 | Advanced Delegation runtime activation (profile_routes pada ASPRI) | Medium | NOT RUN — config OFFLINE_VERIFIED, runtime N07 |
| B-14 | GUI profile creation | Low | UNKNOWN — tidak relevan N06 (CLI digunakan) |
| B-15 | Automatic Desktop tab opening dari chat ASPRI | Medium | LIMITED — source ada, otomasi dari chat UNKNOWN |
| B-18 | Profile-specific fallback | Medium | NOT RUN — fallback list kosong dalam draft; resolver efektif belum diverifikasi |
| B-19 | Credential inheritance antar-profile | Medium | NOT RUN — `--no-credentials` mencegah copy; shared quota tetap; route ke profile lain belum diuji |
| B-20 | Hostinger MCP inheritance ke worker | Medium | BLOCKED — config disabled, tetapi `delegate_task` tanpa `toolsets` eksplisit masih mewarisi parent tools |
| B-21 | Tool allowlist enforcement untuk delegation child | Medium | BLOCKED — tidak ada native config key untuk default toolset subset; harus `toolsets=[...]` per call |
| B-22 | Protected completion enforcement | Medium | LIMITED — policy + supervised completion, bukan hard gate |
| B-16 | Project-board link | Low | NOT RUN — interface ada, belum dikonfigurasi |

## 11. Persyaratan A2/A3/A4 untuk N07

| Gate | Persyaratan | Status |
|---|---|---|
| A2 (credential/provider) | Verifikasi route Codex dan tamsroute efektif per profile; konfirmasi shared quota Codex; verifikasi `deepseek-v4-pro`/`openrouter` route jika digunakan; periksa Hostinger MCP dihapus dari effective tool catalog ASPRI sebelum delegation | PENDING |
| A3 (smoke dengan anggaran) | Owner menetapkan batas biaya smoke; fixture PPDBM-SYN/Moodle-SYN siap; stop condition; observasi tersanitasi; jalankan T01–T19 dari N05; tidak ada data produksi | PENDING |
| A4 (pilot supervised) | Board `ai-house-pilot` di-switch ke current; satu dispatcher (supervisor); pertama-tama buat satu task non-runnable (status=blocked) untuk verifikasi schema; kemudian task READY dengan model dipin; Owner mengawasi; stop pada anomali | PENDING |

## 12. Estimasi biaya smoke test

Estimasi kasar berdasarkan konfigurasi model (bukan benchmark aktual):

| Skenario | Model | Estimasi token/call | Estimasi biaya/call |
|---|---|---|---|
| T01 ASPRI→Supervisor (profile_routes) | gpt-6.2-sol (Codex) | ~3K input + ~1K output | Subscription quota (tidak tunai) |
| T04 Junior berhasil | glm-5.3-flash (tamsroute) | ~5K input + ~2K output | ~$0.01–0.02 |
| T07 Junior→Senior escalation | glm-5.3-flash → glm-5.3 | ~10K total | ~$0.02–0.05 |
| T09 Reviewer menolak | gpt-6.2-sol (Codex) | ~4K input + ~1K output | Subscription quota |
| T13 Project PPDBM-SYN | glm-5.3-flash | ~8K total | ~$0.02 |

Minimum test calls: T01, T04, T07, T09 (4 calls) untuk validasi dasar. Full suite T01–T19: ~15–20 calls. Estimasi total: <$1 untuk tamsroute calls; Codex calls menggunakan subscription quota (tidak tunai, tetapi menghabiskan kuota).

Jangan memulai smoke tanpa Owner menetapkan batas biaya eksplisit dan stop condition.
