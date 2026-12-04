# DECISIONS

Keputusan arsitektur dan operasional. Status lifecycle: PROPOSED → OWNER_APPROVED_DESIGN → TECHNICALLY_VERIFIED → RATIFIED → DEFERRED.

## Keputusan P01–P03

| ID | Keputusan | Status | Alasan |
|----|-----------|--------|--------|
| D01 | Baseline = Hermes v0.23.5 commit a428f5344f77; runtime = source | TECHNICALLY_VERIFIED | `hermes --version` RUNTIME_VERIFIED |
| D02 | Semua perubahan project di repo project; Hermes read-only | OWNER_APPROVED_DESIGN | Perlindungan instalasi asli |
| D03 | Secrets tidak pernah dibaca; hanya existence check | OWNER_APPROVED_DESIGN | Security by Design |
| D04 | Git status Hermes = clean | TECHNICALLY_VERIFIED | Integrity verifikasi |
| D05 | max_in_progress disetel eksplisit di profile pilot | PROPOSED | Membutuhkan profile pilot (P04) |
| D06 | kanban.auto_decompose dinonaktifkan di profile pilot | PROPOSED | Risiko pemborosan token |
| D07 | kanban.auto_subscribe_on_create dinonaktifkan di profile pilot | PROPOSED | Risiko wakeup tidak perlu |
| D08 | fallback_providers dikonfigurasi setelah approval A2/A3 | BLOCKED | Membutuhkan identifikasi paket token Owner |
| D09 | P03 gunakan mock tests, tidak ada request provider asli | OWNER_APPROVED_DESIGN | Authorization & Scope |
| D10 | Gateway = pendekatan C (Minimal Custom Control Plane) + native untuk routing/fallback/pools | OWNER_APPROVED_DESIGN | Owner menetapkan D10/C sebagai arah desain; native execution middleware sebagai lapisan tambahan (R02); belum diratifikasi teknis |
| D11 | Review = downstream QA card (default) | OWNER_APPROVED_DESIGN | Owner menetapkan D11; developer tidak menutup protected QA gate; belum diratifikasi teknis |
| D12 | Pin superpowers revision | PROPOSED | Memerlukan perubahan plugin state |
| D13 | approvals.mode efektif: verifikasi runtime | PROPOSED | PARTIAL, perlu P04 |
| D14 | ADR 003/004/005 ratifikasi teknis | DEFERRED | Owner-approved design direction; ratifikasi tertunda sampai bukti verifikasi tersedia (per independent review) |
| D15 | Lokasi pilot + venv installation + backup method | OWNER_APPROVED_DESIGN | A1 diberikan terbatas untuk P02-P03 |
| D16 | Native execution middleware sebagai lapisan tambahan | OWNER_APPROVED_DESIGN | Owner: manfaatkan native execution middleware jika kontrak diverifikasi (R02) |
| D17 | Backup P02 = backup terbatas memuat data privat, bukan full DR | OWNER_APPROVED_DESIGN | Owner: P02 merupakan backup terbatas |
| D18 | P01, P02, P03 berstatus PARTIAL | OWNER_APPROVED_DESIGN | Owner: per independent review |

## Prinsip

- Program First → native Hermes capability prioritas atas.
- Tidak ada dua scheduler, tidak ada dua review workflow duplikasi, tidak ada retry loop tidak terkendali, tidak ada fallback berbayar tanpa budget authorization.
- Developer tidak memiliki otoritas final untuk meloloskan hasil sendiri.
- Actual settlement mencatat biaya yang benar-benar terjadi; jangan menolak pencatatan biaya aktual hanya agar ledger terlihat di bawah cap.
- Jangan menjanjikan hard cap yang tidak dapat ditegakkan oleh upstream provider.

## Architecture Pivot v0.3 (2026-12-01)

| ID | Keputusan | Status | Alasan |
|----|-----------|--------|--------|
| D19 | Architecture Pivot v0.3: Native-First (organisasi DI DALAM Hermes) | OWNER_APPROVED | Owner: manfaatkan Hermes native semaksimal mungkin; Custom Development Last |
| D20 | P04–P18 SUPERSEDED; WSL2/Docker, custom Control Plane/Gateway/BudgetLedger/Mission Control/scheduler/website/database orchestration DEFERRED | OWNER_APPROVED | Pivot; tetap sebagai referensi historis |
| D21 | Kontrol biaya = manual oversight + provider limits + Owner approval (no hard cap claims) | OWNER_APPROVED | Native tidak punya hard budget enforcement (H1); tidak ada custom ledger aktif |
| D22 | Advanced Delegation (official plugin) = kandidat; evaluasi N05; jangan pasang tanpa persetujuan | PROPOSED | Compatible v0.23.5; model_map + profile_routes |
| D23 | GitHub = kandidat penyimpanan (code/docs/skills/template tanpa credential); tidak diintegrasikan sekarang | PROPOSED | Cloud ready; no integration this phase |
| D24 | Desktop Commander EXCLUDED dari arsitektur | OWNER_APPROVED | Owner decision: bukan dependency |
| D25 | Business Web Hosting bukan runtime Hermes tahap ini | OWNER_APPROVED | Untuk deployment aplikasi masa depan |
| D26 | Roadmap baru N01–N09 (Native Configuration Audit → Optional Cloud Migration) | OWNER_APPROVED | Lihat docs/NATIVE-CONFIGURATION-PLAN.md |
| D27 | P01–P03 tetap PARTIAL (tidak PASS menyeluruh); remediation dokumentasi selesai | OWNER_APPROVED | Per independent review |
| D28 | SOUL.md/profile/prompt BUKAN security isolation; supervised-only sampai isolasi memadai | OWNER_APPROVED | C1/H1/H3/H4 dari independent review tetap berlaku |

## N03 — Organization Policy & Role Refinement (2026-12-01, v0.4)

| ID | Keputusan | Status | Alasan |
|----|-----------|--------|--------|
| D29 | Master Design v0.4 sebagai penyempurnaan kebijakan organisasi | OWNER_APPROVED | N03: memadukan v0.2 konsep + v0.3 native-first + RV15-RV19 + N02 kondisi |
| D30 | RV15 Adaptive Entry Tier: pilih tier berdasarkan kompleksitas/biaya total, bukan paksa Junior | OWNER_APPROVED | Owner N03 |
| D31 | RV16 ASPRI Autonomous Decision Authority: keputusan rutin dalam scope/anggaran/risiko rendah | OWNER_APPROVED | Owner N03 |
| D32 | RV17 Lowest Total Cost of Successful Completion: bukan hanya harga per token | OWNER_APPROVED | Owner N03 |
| D33 | RV18 Adaptive Cost Intelligence: evidence-based model selection; UNKNOWN jika data belum ada | OWNER_APPROVED | Owner N03 |
| D34 | RV19 Risk-Based Owner Approval: Owner hanya untuk risiko tinggi/material/produksi/irreversible | OWNER_APPROVED | Owner N03 |
| D35 | D05-D07: auto_decompose=false + auto_subscribe=false VERIFIED pada 6 profile baru (N02); max_in_progress belum diset | PARTIAL | N02 config set verified; max_in_progress = N06 |
| D36 | B-14: CLI profile creation VERIFIED; GUI profile creation masih UNKNOWN | PARTIAL | N02 CLI verified; dashboard not tested |

## N04 — Skills & Native Project Management (2026-12-01)

| ID | Keputusan | Status | Alasan |
|----|-----------|--------|--------|
| D37 | RV20 Automatic Project Recognition | OWNER_APPROVED | Owner N04: ASPRI recognizes projects from conversation |
| D38 | RV21 ASPRI as Project Lifecycle Manager | OWNER_APPROVED | Owner N04: ASPRI manages project creation/reuse/context |
| D39 | RV22 Project-Based Session Organization | OWNER_APPROVED | Owner N04: hybrid Main Office + Project Room |
| D40 | RV23 Project Workspace & Context Separation | OWNER_APPROVED | Owner N04: separate context per project |
| D41 | RV24 Project Reuse & Duplicate Prevention | OWNER_APPROVED | Owner N04: check existing before create |
| D42 | RV25 Project-Based Kanban Board | OWNER_APPROVED | Owner N04: target N06 |
| D43 | 4 custom skills created (project-management, cost-intelligence, escalation-handoff, quality-gate) | CONFIGURED | N04: minimum non-duplicative skills |
| D44 | Native desktop_project tool verified (SOURCE) | SOURCE | N04: project_tools.py inspected |
| D45 | N04: create programatis tidak ditemukan via CLI; koreksi bukti N05, bukan perubahan RV22 | SOURCE / LIMITED | RPC session.create dan Sessions API tersedia di source; akses otomatis dari percakapan ASPRI dan fokus Desktop belum terbukti |
| D46 | N06: Config keenam profile diterapkan (delegation, MoA, MCP, kanban) | OFFLINE_VERIFIED | 50 config set exit 0; dibaca kembali dan cocok; runtime NOT RUN |
| D47 | N06: ASPRI profile_routes aktif dengan default=supervisor | CONFIGURED | delegation.backends.profile_routes.default=supervisor; schema cocok source; runtime activation N07 |
| D48 | N06: Board ai-house-pilot dibuat kosong; review_dispatlse; downstream QA card sebagai satu-satunya mekanisme review | CONFIGURED | 0 tasks; stats verified; satu jalur review dipilih |
| D49 | N07-A: platform_toolsets.cli eksplisit + no_mcp per profile | OFFLINE_VERIFIED | 6 profile; tools list cocok; MCP hostinger.enabled=false per-profile |
| D50 | N07-A: Board ai-house-pilot diarsipkan (0 tasks, recoverable) | CONFIGURED | Dispatcher tidak menyapu board archived; board DB intact di _archived/ |
| D51 | N07-A: profile_routes BLOCKED; delegation dihapus dari ASPRI CLI allowlist | BLOCKED | Route configured tetapi tidak dapat dipanggil dari sesi ASPRI baru sampai toolset subset terverifikasi |
| D52 | N07-A: fallback_providers=[] + auxiliary.free_only=true per profile | OFFLINE_VERIFIED | Mencegah fallback inherited dan OpenRouter paid lane untuk auxiliary |
| D53 | N07-A: Fixture PPDBM-SYN dan MOODLE-SYN siap (4/4 test PASS) | OFFLINE_VERIFIED | Deterministic tests lulus; no production data |
| D54 | Identitas publik enam agent: Alfina, Raka, Naya, Arga, Aulia, Dimas; pertahankan ID teknis | CONFIGURED; OFFLINE_VERIFIED terbatas | `profile.yaml` display_name/description + SOUL.md di enam profile; `hermes profile list` menampilkan nama publik. ID, routing, session, memory, skill, dan config tidak diubah oleh rename. Sidebar Desktop dan konsistensi seluruh referensi belum diverifikasi; AGENTS.md diperbarui setelah Owner memberi izin eksplisit. AssertionError pemeriksaan sebelumnya berasal dari ekspektasi salah yang memasukkan `default` sebagai subfolder `profiles`; evidence direktori aktual menunjukkan enam named profiles saja, sedangkan `default` tinggal di Hermes root. Pemeriksaan ulang memakai roster enam named profile lulus; tidak ada profile yang hilang. |
| D55 | Sinkronisasi dokumentasi primary provider & main model ketujuh profile | OFFLINE_VERIFIED (no runtime check) | Konfigurasi dilakukan manual oleh Owner via Hermes GUI dan dibaca ulang offline via `hermes [-p <profile>] config get model --json` tanpa `--raw`/credential. Seluruh 7 profile memakai `model.provider=9routers`; main model aktual CLI: `default=hermes-eco`, `aspri=cx/gpt-6-sol`, `supervisor=hermes-smart`, `frontend/backend/tester=hermes-eco`, `reviewer=hermes-independent-reviewer`. Ketidaksesuaian terhadap matrix Desktop Commander tercatat pada `default` dan `aspri` (DC mencatat `hermes-smart`). Tidak mengubah config, fallback, atau status N07. |
| D56 | N07 Native Fallback Configuration pada enam profile organisasi | CONFIGURED + OFFLINE_VERIFIED (`RUNTIME_VERIFIED: NOT RUN`) | Primary tidak diubah (`aspri`/`supervisor`: `9routers/hermes-smart`; `frontend`/`backend`/`tester`: `9routers/hermes-eco`; `reviewer`: `9routers/hermes-independent-reviewer`). `fallback_providers` diset via native CLI dan divalidasi dengan `hermes -p <role> fallback list` + `fallback check --json` (static): `aspri`=`[openai-codex/gpt-6-sol]`; `supervisor`=`[9routers/hermes-max, openai-codex/gpt-6-sol]`; `frontend`/`backend`=`[9routers/hermes-smart, openai-codex/gpt-6-sol]`; `tester`=`[9routers/hermes-smart]`; `reviewer`=`[]`. Kandidat ditandai `FALLBACK_BLOCKED`: `hermes-eco` untuk `aspri` (lebih lemah + risk-blind + satu proxy/pool awal), `Nous Free` untuk `tester` (`account_tier=anonymous`, `free_inference_active=false`, `404`/`429` di 9Router, lebih lemah), `cx/gpt-5.6-sol-review` / alternatif `reviewer` (identik dengan hop #1 combo primary, absen di `openai-codex` direct, provider independen belum berkredensial, Codex umum melanggar independensi). |
