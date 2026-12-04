# HERMES AI SOFTWARE HOUSE — MASTER DESIGN v0.4

- **Status:** OWNER_APPROVED (N03, 2026-12-01)
- **Supersedes:** v0.3 (roadmap N01-N09 retained, refined by v0.4 policies)
- **Preserves:** v0.2 (RV01-RV14), v0.3 (native-first architecture), independent review findings
- **Prasyarat baca:** PROJECT-STATE.md, AGENTS.md, docs/NATIVE-CAPABILITY-MATRIX.md, docs/NATIVE-CONFIGURATION-PLAN.md

## 1. Visi

Membentuk organisasi AI Software House di dalam Hermes Agent yang sudah terpasang. Hermes Desktop adalah antarmuka utama. Custom development hanya sebagai pilihan terakhir.

## 2. Prinsip

1. Configuration First
2. Native Features First
3. Skills First
4. Official Plugin Second
5. Custom Development Last
6. Cloud Ready
7. Program First, AI Second
8. Adaptive Entry Tier (RV15 — Junior First bukan aturan mutlak)
9. GLM First jika kompeten dan ekonomis
10. Independent Quality Verification
11. Lowest Total Cost of Successful Completion (RV17)

## 3. Arsitektur (Native-First)

```
Owner (Desktop Chat)
  -> ASPRI (main session / SOUL identity)
      -> Supervisor (profile, event-triggered)
          -> Hermes Native Kanban (satu dispatcher per board)
              -> Specialist Agents (profile + per-task model override)
                  Frontend | Backend | Tester | Reviewer
                      -> Protected QA Gate (downstream QA card)
                          -> Verified Completion (SHA + test version + reviewer)
```

Custom gateway, control plane, ledger, dashboard, sandbox = DEFERRED. Kontrol biaya = manual oversight + provider limits + Owner approval (D21). SOUL.md/profile/prompt BUKAN security isolation (D28).

## 4. Struktur Organisasi (Primary Provider & Model Sync — OFFLINE_VERIFIED)

| Role | Nama tampilan | ID profile | Model default (CLI readback) | Provider | Status |
|---|---|---|---|---|---|
| Default (root) | Default | default | hermes-eco (DC: hermes-smart) | 9routers | OFFLINE_VERIFIED (manual GUI; runtime NOT RUN) |
| Executive Personal Assistant | Alfina | aspri | hermes-smart | 9routers | OFFLINE_VERIFIED (primary & fallback static; runtime NOT RUN) |
| Technical Supervisor | Raka | supervisor | hermes-smart | 9routers | OFFLINE_VERIFIED (primary & fallback static; runtime NOT RUN) |
| Frontend Engineer | Naya | frontend | hermes-eco | 9routers | OFFLINE_VERIFIED (primary & fallback static; runtime NOT RUN) |
| Backend Engineer | Arga | backend | hermes-eco | 9routers | OFFLINE_VERIFIED (primary & fallback static; runtime NOT RUN) |
| Quality Assurance Engineer | Aulia | tester | hermes-eco | 9routers | OFFLINE_VERIFIED (primary & fallback static; runtime NOT RUN) |
| Independent Reviewer | Dimas | reviewer | hermes-independent-reviewer | 9routers | OFFLINE_VERIFIED (primary; fallback FALLBACK_BLOCKED; runtime NOT RUN) |

Catatan sinkronisasi: konfigurasi provider dan main model dilakukan manual oleh Owner melalui Hermes GUI dan diverifikasi secara offline via `hermes [-p <profile>] config get model --json` tanpa membaca credential. Native `fallback_providers` per-profile dikonfigurasi pada N07 (maks 2 efektif, tanpa mengubah primary, `RUNTIME_VERIFIED: NOT RUN`):
- `aspri`: `[openai-codex/gpt-6-sol]` (`hermes-eco` `FALLBACK_BLOCKED`: lebih lemah/risk-blind & satu proxy/pool awal).
- `supervisor`: `[9routers/hermes-max, openai-codex/gpt-6-sol]`.
- `frontend`, `backend`: `[9routers/hermes-smart, openai-codex/gpt-6-sol]`.
- `tester`: `[9routers/hermes-smart]` (`Nous Free` `FALLBACK_BLOCKED`: `account_tier=anonymous`, `free_inference_active=false`, `404`/`429` pada 9Router, lebih lemah/risk-blind).
- `reviewer`: `[]` (`FALLBACK_BLOCKED`: `cx/gpt-5.6-sol-review` identik dengan hop #1 primary combo dan tidak ada pada `openai-codex` direct; alternatif independen tanpa kredensial; fallback Codex umum melanggar independensi).

| Documentation | on-demand subagent/skill | — | — | — | — |
| Knowledge Manager | on-demand skill/aux | — | — | — | — |

Nama tampilan bersifat presentasional; ID profile teknis dipertahankan agar referensi, session, routing, credential scope, project, dan history tetap utuh. Nama dan gender adalah persona AI, bukan klaim sebagai manusia.

Junior/Senior/Professional = competency tier (model override via `kanban set-model`), bukan profile terpisah.

## 5. Kebijakan Organisasi (RV15-RV19)

### RV15 — Adaptive Entry Tier

Junior First bukan aturan mutlak. Pemilihan tier awal didasarkan pada kompleksitas, risiko, urgensi, acceptance criteria, kemampuan model, historical performance, perkiraan percobaan ulang, perkiraan biaya total, ketersediaan kuota subscription. Jangan memaksakan Junior jika Senior atau Professional diperkirakan lebih efisien.

### RV16 — ASPRI Autonomous Decision Authority

ASPRI berwenang menyetujui keputusan rutin (termasuk penggunaan Senior/Professional langsung) selama: scope yang disetujui, risiko rendah, tidak perlu perubahan prioritas material, dalam batas anggaran, tidak produksi, tidak perlu credential/permission baru, tidak irreversible. Owner tidak perlu dimintai persetujuan untuk setiap pergantian model/eskalasi rutin.

### RV17 — Lowest Total Cost of Successful Completion

Tujuan utama: menyelesaikan pekerjaan dengan biaya total serendah mungkin tanpa mengorbankan kualitas. Pertimbangkan: input/output token, cached token, reasoning usage, jumlah percobaan, biaya subagent/Supervisor/ASPRI/auxiliary/testing/review, potensi rework, waktu, opportunity cost kuota. Model termurah per token belum tentu termurah total.

### RV18 — Adaptive Cost Intelligence

ASPRI menggunakan evidence untuk meningkatkan keputusan pemilihan model. Pertahankan: model capabilities, harga provider, ketersediaan quota, historical success rate, retry frequency, cost per successful task, reviewer feedback, task complexity, model reliability, actual usage. Program deterministik untuk perhitungan; AI hanya untuk reasoning. UNKNOWN/ESTIMATED jika data belum tersedia.

### RV19 — Risk-Based Owner Approval

Persetujuan Owner diperlukan jika: risiko tinggi, urgensi material, anggaran berpotensi terlampaui, scope berubah material, pembelian kredit/subscription, credential/permission baru, production, perubahan keamanan, tindakan irreversible. ASPRI menyampaikan: alasan, pilihan, estimasi biaya, risiko, dampak kualitas/waktu, rekomendasi efisien.

## 6. Feedback-Driven Escalation

Alur: Adaptive Entry Tier -> Implementation -> Deterministic Testing -> Review -> Decision.

Keputusan: PASS | RETRY | ESCALATE | REPLAN | BLOCKED | APPROVAL_REQUIRED | STOP.

Kegagalan: identifikasi penyebab -> correction tier sama -> evaluasi biaya -> tier lebih tinggi jika efisien -> hentikan jika tidak progress atau failure budget tercapai.

Junior -> Senior -> Professional. Jika Professional gagal: Supervisor evaluasi ulang, ASPRI tentukan apakah perlu Owner.

Usulan awal: maksimal 2 attempt total per tier (POLICY PILOT, belum diratifikasi). Cumulative failure budget lintas tier dan provider. Provider timeout/rate limit/quota = bukan capability failure.

Structured handoff: Project ID, Task ID, Attempt ID, current tier+model, objective, AC, changed files/checkpoint, test results, error evidence, reviewer findings, previous attempts, remaining budget, recommended next action.

## 7. Model & Provider Strategy

Catatan konfigurasi aktual: primary provider ketujuh profile saat ini adalah `9routers` sesuai Bagian 4 (diatur manual Owner via GUI, `OFFLINE_VERIFIED` tanpa klaim runtime); tabel di bawah merupakan rancangan tier kebijakan.

| Tier | Kandidat model | Provider |
|---|---|---|
| Junior | GLM-5.3 Flash, alternatif ekonomis | tamsroute |
| Senior | DeepSeek V4 Pro, GLM-5.2/5.3, lain jika kompeten | tamsroute |
| Professional | GPT (Codex OAuth / tamsroute), Claude, reasoning lain | openai-codex / tamsroute |
| MAX | Pilihan kemampuan dalam Professional, bukan tier tambahan | — |

Provider fallback = horizontal. Competency escalation = vertikal. Failback ke route lebih efisien setelah kondisi memungkinkan. Native Hermes first. Jika tidak ada route aman/tersedia/otorisasi: pause + lapor ASPRI.

Pemisahan: Profile | Role | Competency tier | Model | Provider | Route | Credential | Billing | Quota scope.

## 8. Hierarchical Memory & Continuous Learning

5 level: Owner | Global organization | Project | Role | Task.

Progressive context loading. Documentation/Knowledge = on-demand skill/subagent.

Learning: Evidence -> Lesson -> Independent Validation -> Versioned Knowledge/Skill -> Controlled Adoption. Jangan ubah security/budget/credential policy atau system prompt secara otomatis.

## 9. Native Kanban Workflow

Kanban = task source of truth. Satu dispatcher per board. Developer done = opens QA card (downstream). Reviewer != developer. Completion contract terikat SHA + test version + reviewer identity. Protected enforcement = target N06-N07 (belum diverifikasi runtime).

Config pilot per-profile (N02 VERIFIED): auto_decompose=false, auto_subscribe_on_create=false, review_dispatch=true. max_in_progress=2 belum diset (N06).

## 10. Batasan Keamanan (dari Independent Phase 0 Review)

- C1: Execution middleware DAPAT short-circuit tetapi exception=fail-open; coverage tidak universal
- H1: No hard budget enforcement native; manual oversight (D21)
- H3: complete_task accepts ready+review; request_review can reassign same card; disiplin alur diperlukan
- H4: Native backup scope includes credential; P02 backup PRIVATE
- D28: SOUL.md/profile/prompt BUKAN security isolation; supervised-only sampai isolasi memadai
- B-11: Sandbox isolation DEFERRED
- Profile bukan sandbox keamanan

## 11. Cloud Ready

Konfigurasi portabel (profiles = direktori, skills = file, boards = SQLite, SOUL.md/memory = file). GitHub = kandidat penyimpanan (tidak diintegrasikan sekarang). Business Web Hosting = deployment masa depan (bukan runtime Hermes). N09 = optional cloud migration.

## 12. Traceability Matrix (RV01-RV19)

| ID | Requirement | Status | Realisasi |
|---|---|---|---|
| RV01 | Central AI Gateway | DEFERRED (custom) | Manual oversight + native fallback + provider limits |
| RV02 | Adaptive ASPRI | POLICY | SOUL.md aspri + RV16/RV17/RV18 |
| RV03 | Adaptive Supervisor | POLICY | SOUL.md supervisor + RV15 |
| RV04 | Task classification T0-T4 | POLICY | Supervisor SOUL.md; kanban create |
| RV05 | Early exit / progress detection | POLICY | Feedback-driven escalation; tool_loop_guardrails native |
| RV06 | Cumulative failure budget | POLICY | kanban.failure_limit=2 native; cumulative lintas tier = policy |
| RV07 | Protected Quality Gate | POLICY + NATIVE | Downstream QA card; completion_contract; runtime N06-N07 |
| RV08 | Risk-based reviewer | POLICY | SOUL.md reviewer; risk-adaptive review |
| RV09 | Provider trust policy | POLICY | Fallback chain native; authorization Owner |
| RV10 | Progressive context loading | POLICY | Hierarchical memory; compression native |
| RV11 | Crash recovery / idempotency | NATIVE | kanban idempotency_key; claim/lease/stale reclaim |
| RV12 | Revised model pool | POLICY | Model pool RV15-RV18; per-task set-model |
| RV13 | MVP-first delivery | POLICY | Supervisor task planning |
| RV14 | Adaptive Subscription-Aware Routing | DEFERRED (custom) | Native model/provider override; Advanced Delegation N05 |
| RV15 | Adaptive Entry Tier | OWNER_APPROVED | N03 SOUL.md + policy |
| RV16 | ASPRI Autonomous Decision Authority | OWNER_APPROVED | N03 SOUL.md aspri |
| RV17 | Lowest Total Cost of Successful Completion | OWNER_APPROVED | N03 policy; RV18 |
| RV18 | Adaptive Cost Intelligence | OWNER_APPROVED | N03 policy; program deterministik |
| RV19 | Risk-Based Owner Approval | OWNER_APPROVED | N03 policy |

## N04 Additions (RV20-RV25)

| ID | Requirement | Status | Realisasi |
|---|---|---|---|
| RV20 | Automatic Project Recognition | OWNER_APPROVED | N04: ASPRI SOUL.md + skill project-management |
| RV21 | ASPRI as Project Lifecycle Manager | OWNER_APPROVED | N04: ASPRI SOUL.md + skill project-management |
| RV22 | Project-Based Session Organization | OWNER_APPROVED | Main Office + Project Room hybrid; N05: create/resume ada pada source Desktop/Gateway, otomasi dari chat ASPRI tetap LIMITED |
| RV23 | Project Workspace & Context Separation | OWNER_APPROVED | N04: native desktop_project create/switch; SOUL.md policy |
| RV24 | Project Reuse & Duplicate Prevention | OWNER_APPROVED | N04: skill project-management duplicate prevention section |
| RV25 | Project-Based Kanban Board | OWNER_APPROVED (target N06) | N04: policy; native Kanban board per-project = N06 |

## 13. Hubungan dengan Dokumen Historis

| Dokumen | Status |
|---|---|
| v0.2 | Referensi historis; RV01-RV14 dipertahankan |
| v0.3 | Referensi; native-first architecture retained |
| v0.4 | Current —OWNER_APPROVED |
| IMPLEMENTATION-PLAN P04-P18 | SUPERSEDED |
| ADR 001-005 | Referensi; 003 gateway input, 004/005 Kanban/QA retained |
| Phase 0 reports | Referensi historis |
| Backup P02 | PRIVATE, terbatas |
| Evidence + mock tests | Referensi; pilot/tests sandbox |
