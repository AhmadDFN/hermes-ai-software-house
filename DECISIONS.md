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
