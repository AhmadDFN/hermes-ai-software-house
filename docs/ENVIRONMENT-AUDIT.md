# Hermes AI Software House — Environment Audit

**ID:** EA-2026-12-01 | **Versi:** 1.0 | **Tanggal:** 1 Desember 2026 (WIB)  
**Status:** audit statis read-only selesai; validasi runtime tertunda.  
**Desain acuan:** [Master Design v0.2](HERMES-AI-HOUSE-MASTER-DESIGN-v0.2.md).  
**Dokumen terkait:** [Gap Analysis](GAP-ANALYSIS.md) · [Implementation Plan](IMPLEMENTATION-PLAN.md).

## 1. Ringkasan keputusan

Instalasi Windows yang sudah ada merupakan baseline dan harus dipertahankan. Source checkout Hermes bertag `v0.23.5` menyediakan banyak komponen native yang relevan: Kanban, profiles, review, middleware, provider plugins, fallback dan worktree. Provider custom `tamsroute` sudah dikonfigurasi dengan model default `glm-5.2`. Tidak diperlukan reinstall Hermes sebagai langkah default.

**GO untuk perencanaan dan persiapan offline; NO-GO untuk autonomous worker berbayar atau akses production.** Terminal masih lokal, WSL belum dipasang, Docker belum ditemukan, fallback belum dikonfigurasi secara eksplisit, dan kontrol biaya per request belum terbukti. Kuota Plus/Codex dan paket token lain belum diuji. Tidak ada perubahan pada instalasi dalam audit ataupun penyusunan dokumen ini.

## 2. Sumber, ruang lingkup, dan metode

- S1: Master Design v0.2, SHA-256 `ad907db54a22af48b31c514333dd6bb000d6815529c55ae6cd2fbf9482708929`; 19 bagian, keputusan #1–12 dan Supervisor, RV01–RV14, AT01–AT34. Keputusan #12 disetujui; 13 rekomendasi review masih usulan dalam persetujuan desain keseluruhan (§18).
- S2: hasil Desktop Commander Remote dari perangkat `iRzellA`, audit sebelumnya pada 1 Desember 2026. Bukti di bawah berasal dari keluaran pemeriksaan aktual dalam percakapan, bukan pengujian ulang pada saat pembuatan file ini.
- S3: file source lokal pada checkout yang diperiksa; hanya metadata, nama file/fungsi, docstring dan konfigurasi terpilih. Tidak menjalankan source Hermes untuk membuktikan perilaku runtime.

Metode: PowerShell inventory, pembacaan nama file dan metadata paket, `git --no-optional-locks ... rev-parse HEAD` dan `describe --tags --always`, Python `-B` untuk inspeksi statis konfigurasi dan schema database. PyYAML tidak tersedia pada Python sistem, sehingga sebagian konfigurasi dipindai sebagai teks dengan filter field. Nama provider/struktur autentikasi diperiksa lokal tanpa mengeluarkan nilai credential. Tidak ada pembacaan isi pesan/memory, request model, install, restart, migrasi, atau pengeditan file Hermes. SQLite dibaca `mode=ro&immutable=1` untuk menghindari write; WAL aktif mungkin tidak tercakup sehingga count bukan snapshot live yang dijamin konsisten.

**Klasifikasi bukti:** OBS = teramati pada host/config; SRC = ditemukan pada source/default/schema, belum diuji; UNKNOWN = belum terverifikasi; PROPOSAL = rekomendasi, bukan kondisi aktual. Tidak adanya file pada lokasi terbatas bukan bukti fitur tidak ada di seluruh perangkat. Tidak ada hasil uji acceptance yang dinyatakan PASS.

## 3. Inventory hardware dan dependency (EA01–EA03)

| Item | Hasil aktual | Bukti/status |
|---|---|---|
| Host | iRzellA, Windows 11 Home Single Language; OS NT 10.0.26300.0 | OBS, Win32_OperatingSystem / OSVersion |
| CPU | Intel Core i5-11400H, 6 core / 12 logical processors | OBS, CIM |
| RAM fisik | 25.479.135.232 byte (~23,73 GiB) | OBS, CIM |
| RAM kosong sesaat | 8.188.952 KiB (~7,81 GiB) | OBS; berubah setiap waktu |
| Virtualization firmware / SLAT | True / True | OBS; bukan bukti hypervisor siap |
| Python sistem | 3.12.2, `C:\Python312\python.exe` | OBS |
| Node.js | v24.18.0 | OBS |
| Git | 2.45.2.windows.1 | OBS |
| PowerShell | 5.1 | OBS |
| WSL | executable tersedia, subsystem belum terpasang (`wsl --list --verbose`) | OBS |
| Docker | CLI tidak ditemukan melalui Get-Command; path default Docker Desktop tidak ada | OBS terbatas, bukan inventaris seluruh disk |
| LiteLLM | CLI tidak ditemukan melalui Get-Command | OBS terbatas; paket Python lain belum diperiksa |
| GPU / bandwidth / CPU load jangka panjang | Tidak diukur | UNKNOWN |

| Drive | Terpakai (GB desimal) | Kosong (GB desimal) |
|---|---:|---:|
| C: | 213,34 | 60,20 |
| D: | 135,82 | 74,04 |
| E: | 99,19 | 28,84 |
| Total | 448,35 | 163,08 |

Angka total dihitung ulang dari byte hasil audit, bukan angka pembulatan pada ringkasan chat. Drive D: kandidat untuk workspace/storage baru jika Owner setuju; jangan relokasi data Hermes. Hardware memadai untuk pilot cloud API secara konservatif; belum diuji beban, browser testing, build besar, atau pemakaian container.

## 4. Instalasi Hermes dan baseline (EA04–EA06)

| Item | Hasil | Status |
|---|---|---|
| Hermes Desktop package | `NousResearchInc.HermesAgent`, versi `2026.7946.591.0` | OBS |
| Source checkout | tag `v0.23.5`, commit `a428f5344f777ccafe389c79d5b09384abef1437` | OBS |
| Source version pyproject | `0.0.0` | OBS; tag Git lebih informatif, versi runtime aktif belum dipastikan |
| CLI discovery | WindowsApps `hermes.exe`; launcher juga ada di `bin/` | OBS |
| Desktop process | 6 proses bernama Hermes Agent terlihat saat pemeriksaan | OBS; bukan 6 worker AI |
| Gateway | direktori dan file state/lock/pid tersedia | OBS; kesehatan/service/listener belum diuji |
| Data root | `C:\Users\ASUS\AppData\Local\hermes` | OBS |
| Source root | `<data-root>\hermes-agent` | OBS |
| Desktop app data | `%APPDATA%\hermes` | OBS |
| Config | `config.yaml` (140.673 byte); `_config_version: 54` | OBS |
| Auth / environment / vault | `auth.json`, `.env`, `vault/`, shared auth metadata tersedia | OBS; nilai rahasia tidak dicantumkan |
| Backup | `backups/`, `.curator_backups/` ditemukan | OBS; validitas dan restore belum diuji |
| Profiles | folder `profiles` tidak ditemukan pada 3 path yang diperiksa | OBS terbatas; lokasi efektif dapat berbeda |
| Skills | 86 file `SKILL.md` di `<data-root>/skills` | OBS; isi/aktivasi/relevansi belum diaudit |
| User-installed plugins | `rtk-rewrite`, `superpowers`; desktop plugin `rtk-rewrite` | OBS nama direktori; status runtime/versi/kepercayaan belum diuji |
| Hooks | folder ada, tidak ada entri pada listing | OBS terbatas; hooks internal tetap dapat tersedia |

Hindari menjalankan updater, mengedit source checkout, atau menginstal dependency pada Python sistem/venv Hermes aktif. Periksa runtime build yang dipakai proses aktif dan kompatibilitas interface pada tahap yang diotorisasi berikutnya. Git tag/commit lokal bukan bukti checkout bersih atau identik dengan binary desktop.

## 5. Konfigurasi yang ditemukan (EA07–EA10)

| Field | Hasil | Interpretasi |
|---|---|---|
| `model.default` | `glm-5.2` | OBS |
| `model.provider` | `custom` | OBS |
| `custom_providers` | nama `tamsroute`, model `glm-5.2` | OBS; endpoint/key tidak dikeluarkan |
| `auth.json` | provider record `nous`; credential pool label `nous` | OBS; tidak membuktikan sesi aktif/kuota |
| Codex OAuth | plugin dan auth modules ditemukan | SRC; tidak ada record Codex pada struktur auth yang diperiksa; cek mekanisme penyimpanan lain sebelum menyimpulkan |
| Fallback chain | tidak ada top-level `fallback_providers` pada config yang dibaca | OBS; source default kosong; config efektif/override lain belum diuji |
| `kanban.review_dispatch` | true | OBS |
| `kanban.auto_decompose` | tidak eksplisit; source default true | SRC default, efektif perlu validasi |
| `kanban.auto_subscribe_on_create` | tidak eksplisit; source default true | SRC default, efektif perlu validasi |
| `max_concurrent_sessions` | key ada; nilai efektif belum diperoleh; source default None | UNKNOWN efektif |
| `agent.max_turns` | 150 | OBS; bukan jumlah token |
| `tool_loop_guardrails.warnings_enabled` | true | OBS |
| `tool_loop_guardrails.hard_stop_enabled` | false | OBS |
| `tool_loop_guardrails.non_interactive_hard_stop_enabled` | true | OBS |
| Warning thresholds | exact failure 2, same tool failure 3, idempotent no progress 2 | OBS hasil scan |
| Hard stop thresholds | exact failure 5, same tool failure 8, idempotent no progress 5 | OBS hasil scan |
| `compression.enabled` | true | OBS |
| Compression threshold / target / max attempts | 0.50 / 0.20 / 3 | OBS |
| `compression.checkpoint_required` | false | OBS |
| `auth.adopt_external_logins` | true | OBS; perlu audit scope dan jalur autentikasi yang sah |
| `terminal.backend` | local | OBS; bukan sandbox |
| `approvals.mcp_reload_confirm` | false | OBS; bukan bukti semua approval tidak aktif |

Config efektif dapat dipengaruhi profile, environment, runtime, plugin dan migration. Jangan menyalin tabel menjadi perintah perubahan otomatis. Pada fase berikutnya, gunakan resolver konfigurasi native yang telah ditinjau dan lakukan diff teredaksi.

## 6. Database dan readiness multi-agent (EA11)

| Database | Ukuran file | Hitungan dari immutable snapshot |
|---|---:|---:|
| `kanban.db` | 118.784 byte | 0 `tasks` |
| `projects.db` | 45.056 byte | 0 `projects` |
| `state.db` | 26.804.224 byte | 29 `sessions` |

Schema yang terlihat: `tasks`, `task_links`, `task_comments`, `task_events`, `task_runs`, `task_attachments`, `kanban_notify_subs`; `projects`, `project_folders`, `project_meta`, `discovered_repos`; `session_model_usage`, `worker_executions`, `worker_receipts`, `session_turn_leases`, `async_delegations`, `resumable_subagents` serta tabel state lain. `state.db-wal` terlihat 3.271.312 byte; hitungan mungkin tertinggal. Tidak ada isi session atau row credential yang diekspor. Jangan mengedit DB native secara langsung atau menyalin DB live tanpa mekanisme snapshot/backup konsisten.

Implikasi: gunakan Kanban sebagai sumber kebenaran task lifecycle, bukan membuat scheduler/DB task kedua. Schema adalah bukti struktur, bukan bukti semantics, atomicity, atau API publik. Verifikasi kontrak operasi sebelum integrasi.

## 7. Inventory extension points (EA12–EA15)

Semua path relatif terhadap source root; source ditemukan, belum diuji runtime.

| Path / bukti | Interpretasi |
|---|---|
| `hermes_cli/kanban_db.py`: Task, board resolution, lifecycle hooks, claim TTL helpers | Board/task coordination native; scope board tidak setara isolasi OS |
| `hermes_cli/kanban_worker_preflight.py`: task_model, refuse_unresolved_model | Ada preflight resolusi model; belum bukti override/tier policy aman |
| `hermes_cli/kanban_workflow.py`, `kanban_db_dispatch.py`, `kanban_db_graph.py`, `kanban_decompose.py` | Kandidat pemanfaatan workflow, dispatch, DAG; kontrak transisi perlu dipastikan |
| `hermes_cli/profiles.py`, `profiles_config.py`, `profile_provision.py` | Profile management; lokasi efektif belum dipastikan |
| `hermes_cli/middleware.py`: apply_llm_request_middleware, run_llm_execution_middleware, run_tool_execution_middleware | Middleware dapat membungkus request/eksekusi; observer bukan enforcement, cakupan seluruh request belum terbukti |
| `hermes_cli/fallback_config.py`: get_fallback_chain, scoped_fallback_chain | Fallback native tersedia pada source; jangan jalankan dua pemilik retry |
| `hermes_cli/auth_codex.py`, `plugins/model-providers/openai-codex/` | Jalur Codex tersedia secara source; entitlement, terms, token scope dan adapter perlu validasi |
| `plugins/model-providers/` | Adapter `custom`, `router`, `google`, `anthropic`, `deepseek`, `zai`, `openai-codex`, `openrouter`, `nous` dan lainnya ditemukan |
| `hermes_cli/proxy/server.py` | Docstring: credential-attaching forwarder, body tidak dimediasi/dilog/rewrite; bukan full budget gateway |
| `hermes_cli/model_cost_guard.py`: expensive_model_warning | Peringatan model mahal pada selection surface, bukan atomic hard cap |
| `hermes_cli/model_data_policy_guard.py`: data_training_warning | Peringatan kebijakan data pada selection; bukan egress enforcement |
| `hermes_cli/dashboard_auth/`, `web_server_*`, `plugins/kanban/dashboard/` | Dashboard dan auth code ada; deployment/auth efektif belum diverifikasi |
| `worktree_*`, `plugins/delegation/default/`, `plugins/security-guidance/` | Komponen ada; perlu verifikasi batas isolasi, izin, serta integrasi runtime |

**Keputusan audit:** uji middleware/native API terlebih dahulu; gunakan LiteLLM atau gateway minimal jika kebutuhan atomic reserve, route policy dan enforcement tidak dipenuhi native. Gateway adalah boundary logis; OAuth tidak dipaksa melewati proxy yang tidak sah. Tidak memodifikasi core sebagai default.

## 8. Risiko dan kapasitas awal (EA16–EA19)

| Risiko | Dampak | Kontrol usulan |
|---|---|---|
| EA16 — Local terminal dan belum ada sandbox teruji | Worker mungkin dapat membaca host/project lain atau secrets | WSL2/container atau isolasi setara; network default deny; OS identity terpisah, mount minimum; uji negatif |
| EA17 — Provider entitlement/billing/trust belum diuji | Salah model, biaya tak terduga, data keluar | Registry route default off untuk sistem baru, verify price/terms/usage/allowance, data sintetis, approved fallback only |
| EA18 — Budget dan kill switch belum terbukti | Overspend, hidden calls, direct bypass | Atomic reservation, settlement, egress control, fail-closed, stop dispatch/request |
| EA19 — Resource headroom terbatas saat audit | OOM, contention, gangguan desktop | Pilot 1 project; ASPRI 1, Supervisor 1, mulai 1 worker teknis; naik ke maksimum 3 teknis setelah load test (developer maks 2, QA maks 1, doc maks 1 dalam total limit) |

Deployment usulan: Windows native tetap menjalankan Hermes Desktop; worker eksekusi terisolasi melalui WSL2/Docker atau alternatif yang lolos pengujian. Kelayakan integrasi lintas host/container belum teruji; jika kontrak dispatch tidak mendukung, evaluasi remote worker native atau deployment pilot terpisah tanpa memigrasi instalasi utama. Jangan membuka dashboard ke internet.

## 9. Yang masih harus diverifikasi sebelum pilot

1. Versi runtime aktif, konfigurasi efektif, lokasi profiles dan API publik plugin; backup konsisten serta restore ke lingkungan terpisah.
2. Sandbox worker (termasuk filesystem/tools/egress), resource limit, ACL dan dashboard authentication; dependency browser/build sesuai project pilot.
3. Kontrak tamsroute, paket token yang belum disebut namanya, entitlement Codex Plus, model ID aktual, harga/cache/reasoning/usage, data policy, shared quota dan reset. Tidak meminta key melalui chat.
4. Cakupan middleware terhadap primary, streaming, auxiliary, retry/fallback, native OAuth, tool eksternal; pengujian direct bypass, concurrent reservation dan fail-closed dengan mock.
5. Review authority, dependency gate, crash recovery, event dedupe dan kill switch. Seluruh AT01–AT34 masih NOT RUN.

## 10. Jejak pemeriksaan

| Referensi | Operasi read-only yang telah dilakukan | Bukti yang digunakan |
|---|---|---|
| E01 | Desktop Commander list_devices; Get-CimInstance/Get-Command/Get-PSDrive/WSL listing | EA01–03 |
| E02 | Get-AppxPackage, Get-Process, directory listing | EA04–06 |
| E03 | Git rev-parse/describe, scan pyproject, config field scan dengan Python -B | EA04, EA07–10 |
| E04 | Auth provider label metadata, SQLite schema/count immutable | EA08, EA11 |
| E05 | AST/docstring/function scan dan folder source, default config | EA12–15 |
| E06 | Docker path/service checks dan CPU virtualization fields | EA03, EA16 |

Perintah audit di atas sudah dilakukan pada audit sebelumnya; bukan skrip untuk dijalankan ulang otomatis. Dokumen dibuat lokal di workspace ChatGPT, bukan di perangkat iRzellA. Tidak ada update/config edit, restart, instalasi, login provider, request AI atau pengeluaran API yang dilakukan untuk pembuatan dokumen.
