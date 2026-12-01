# HERMES AI SOFTWARE HOUSE — MASTER DESIGN v0.3

- **Status:** OWNER_APPROVED (Architecture Pivot v0.3, 2026-12-01)
- **Supersedes:** v0.2 roadmap eksekusi P04–P18 (ditandai superseded/deferred, bukan completed)
- **Dipertahankan sebagai referensi historis:** v0.2, ENVIRONMENT-AUDIT, GAP-ANALYSIS, IMPLEMENTATION-PLAN (P01–P03 historical), seluruh ADR, evidence, laporan Phase 0, backup P02 (PRIVATE)
- **Prasyarat baca:** PROJECT-STATE.md, docs/NATIVE-CAPABILITY-MATRIX.md, docs/NATIVE-CONFIGURATION-PLAN.md

---

## 1. Visi

Membentuk organisasi AI Software House **di dalam Hermes Agent yang sudah terpasang**, bukan membangun aplikasi AI Software House baru menggunakan Hermes sebagai backend. Hermes Desktop adalah antarmuka utama. Maksimalkan fitur native; custom development hanya sebagai pilihan terakhir.

## 2. Prinsip

1. Configuration First
2. Native Features First
3. Skills First
4. Official Plugin Second
5. Custom Development Last
6. Cloud Ready
7. Program First, AI Second
8. Junior First (eskalasi berbasis bukti)
9. GLM First jika kompeten dan ekonomis
10. Independent Quality Verification

## 3. Arsitektur Target

```
Owner (Desktop Chat)
  └→ ASPRI (main session / SOUL identity)
      └→ Supervisor (subagent atau profile)
          └→ Hermes Native Kanban (satu dispatcher per board)
              └→ Specialist Agents (via profile_routes / model_routes / per-task override)
                  ├→ Frontend Developer (Junior default, escalate via set-model)
                  ├→ Backend Developer (Junior default, escalate via set-model)
                  ├→ Tester
                  ├→ Independent Reviewer (profile distinct, /review command)
                  ├→ Documentation Agent
                  └→ Knowledge Manager (skill/aux function)
                      ↓
              Protected QA Gate (downstream QA card, completion contract)
                      ↓
              Verified Completion (reviewer-bound SHA + test version)
```

**Satu router, satu dispatcher per board, satu review workflow.** Developer tidak menutup protected QA gate.

## 4. Struktur Organisasi

| Role | Fungsi | Tier default | Wadah yang diusulkan | Keputusan |
|---|---|---|---|---|
| ASPRI | Komunikasi Owner, orkestrasi ringan | Professional | Main session + SOUL.md | OPEN: profile permanen vs main session |
| Supervisor | Planning, decompose, dispatch | Professional | Subagent dari ASPRI atau profile | OPEN: N02 |
| Frontend Developer | FE implementation | Junior (GLM-5.3 Flash) | Profile + per-task set-model untuk eskalasi | OPEN: N02 |
| Backend Developer | BE implementation | Junior (GLM-5.3 Flash) | Profile + per-task set-model | OPEN: N02 |
| Tester | Test automation | Junior/Senior | Profile | OPEN: N02 |
| Independent Reviewer | Review, QA gate | Professional strong reasoning | Profile distinct; /review command native | OPEN: N02 |
| Documentation Agent | Dokumentasi | Junior | Profile atau subagent | OPEN: N02 |
| Knowledge Manager | Skill/memory curation | — | Skill + auxiliary function (bukan profile permanen) | OPEN: N02 |

**Eskalasi tanpa penggandaan profile:** satu profile per domain (junior default); eskalasi Senior/Professional via `kanban set-model` per task, bukan profile terpisah per tier.

**Pertanyaan terbuka N02:** apakah semua role memerlukan profile permanen, atau cukup kombinasi profile + subagent + per-task model override? Evaluasi trade-off: profile = credential/SOUL/skill/terminal policy terpisah; subagent = lebih ringan tapi berbagi scope parent.

## 5. Model & Provider Strategy

| Route | Model | Provider | Penggunaan |
|---|---|---|---|
| Economical | GLM-5.3 Flash | tamsroute (custom) | Pekerjaan rutin junior: coding, test, docs |
| Reasoning | (strong reasoning model) | tamsroute / Anthropic / Gemini | Planning, review kompleks, debugging sulit |
| ChatGPT Plus | (Codex model) | openai-codex (OAuth) | Bila ekonomis dan kompeten |
| Fallback | (alternatif) | zai / openrouter / lainnya | Limit atau gangguan; setelah A2/A3 |

- Utamakan routing native: `delegation.model`/`delegation.provider`, per-task `set-model`, `hermes model`, MoA, auxiliary models per fungsi.
- Advanced Delegation (official plugin) sebagai kandidat untuk `model_map` dan `profile_routes` — evaluasi N05, jangan pasang tanpa persetujuan.
- Auxiliary models per fungsi: `auxiliary.kanban_decomposer`, `goal_judge`, `triage_specifier`, `profile_describer`, `curator`, `monitor`, compression — route via `hermes model` → auxiliary.
- Subagent concurrency konservatif: `delegation.max_concurrent_children` rendah (2–3).

## 6. Batasan Keamanan (dipertahankan dari Independent Phase 0 Review)

Temuan C1/H1/H2/H3/H4 dari reviewer tetap berlaku sebagai batasan arsitektur:

1. **SOUL.md, profile, dan prompt BUKAN pengganti security isolation.** Tidak ada autonomous worker dengan akses penuh host/production.
2. **C1:** Native execution middleware DAPAT short-circuit (deny=0 send) tetapi exception behavior fail-open (1 send). Bukan boundary tunggal; coverage tidak universal (auxiliary route=None, Codex App-Server, proxy bypass).
3. **H1:** BudgetLedger reservasi bukan hard cap (settlement > cap diterima). **Tidak mengklaim hard budget enforcement native.** Kontrol biaya: persetujuan Owner, batas penggunaan provider jika tersedia, pengawasan manual.
4. **H3:** `complete_task` menerima status `ready` tanpa review gate; `request_review` dapat mengganti assignee pada kartu yang sama. Developer TIDAK boleh menutup protected QA gate; butuh disiplin alur + binding SHA/test version/reviewer identity.
5. **H4:** `hermes backup` command ADA; scope dapat mencakup credential. Backup P02 = PRIVATE, terbatas.
6. Satu dispatcher per board; tidak ada dua review workflow; tidak ada fallback berbayar tanpa persetujuan Owner.
7. Workspace sintetis, izin terbatas, human approval, review independen untuk pengujian awal.
8. Jika isolasi teknis memadai belum tersedia (WSL2/Docker deferred): batasi pengujian pada konfigurasi dan pekerjaan yang diawasi Owner.

## 7. Cloud Ready

- Konfigurasi portabel: profiles = direktori, skills = file, boards = SQLite, SOUL.md/memory = file.
- GitHub sebagai kandidat penyimpanan source code, dokumentasi, skills, template konfigurasi **tanpa credential**. Tidak diintegrasikan pada tahap ini.
- Business Web Hosting (Hostinger) untuk deployment aplikasi yang kompatibel di masa depan — **bukan target runtime Hermes** pada tahap ini.
- Migrasi ke Linux VPS / remote Hermes Gateway = N09 (opsional, masa depan).

## 8. Roadmap N01–N09 (ringkas)

| Fase | Tujuan | Approval |
|---|---|---|
| N01 | Native configuration audit (read-only) | Tidak (read-only) |
| N02 | Organization profiles (design + dry-run) | A1-lite (membuat profile = ubah hermes home) |
| N03 | SOUL.md & role instructions | A1-lite |
| N04 | Skills & shared knowledge mapping | A1-lite (skills creation) |
| N05 | Advanced Delegation evaluation | Persetujuan plugin |
| N06 | Native Kanban workflow design | A1-lite (board init + config keys pilot) |
| N07 | Controlled pilot project (supervised) | Owner supervision + A2/A3 untuk provider |
| N08 | Evaluation & optimization | Tidak (read + reports) |
| N09 | Optional cloud migration | Persetujuan terpisah (masa depan) |

Detail lengkap: `docs/NATIVE-CONFIGURATION-PLAN.md`.

## 9. Yang Ditunda (deferred — bukan dibatalkan)

- Instalasi WSL2 dan Docker
- Custom Control Plane / AI Gateway / BudgetLedger / Mission Control / custom scheduler
- Pembuatan website management
- Pembuatan database orchestration baru
- Instalasi plugin tanpa persetujuan (termasuk Advanced Delegation)
- Integrasi GitHub, deployment, pembelian infrastruktur

## 10. Hubungan dengan Dokumen Historis

| Dokumen | Status |
|---|---|
| MASTER-DESIGN v0.2 | Referensi historis; roadmap P04–P18 superseded |
| IMPLEMENTATION-PLAN (P01–P03) | P01–P03 PARTIAL historical; P04–P18 superseded/deferred |
| ENVIRONMENT-AUDIT, GAP-ANALYSIS | Referensi; diverifikasi ulang di N01 |
| ADR 001–005 | Referensi; 003 (gateway) input untuk batasan; 004/005 (Kanban/QA) tetap relevan untuk N06 |
| PHASE-0 reports (implementer, review, remediation) | Referensi historis |
| Backup P02 | PRIVATE, terbatas; dipertahankan |
| Evidence JSON + mock tests | Referensi; pilot/tests tetap sebagai sandbox eksperimen |
