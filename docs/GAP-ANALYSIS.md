# Hermes AI Software House — Gap Analysis

**Versi:** 1.0 | **Tanggal:** 1 Desember 2026 | **Status:** usulan untuk review Owner  
**Baseline:** [Environment Audit](ENVIRONMENT-AUDIT.md), [Master Design v0.2](HERMES-AI-HOUSE-MASTER-DESIGN-v0.2.md).  
**Eksekusi lanjutan:** [Implementation Plan](IMPLEMENTATION-PLAN.md).

## 1. Keputusan readiness

Hermes lokal memiliki fondasi yang relevan, tetapi source/module/schema tersedia tidak berarti fitur telah diaktifkan, aman, atau lolos pengujian. Rekomendasi: Native-First Hybrid, tanpa mengganti instalasi Windows atau membuat scheduler kedua. Gunakan pilot terpisah; semua tindakan implementasi menunggu approval. Desain keseluruhan v0.2 termasuk RV01–RV13 belum mendapatkan persetujuan eksplisit dalam percakapan; RV14 telah disetujui. Permintaan membuat rencana bukan izin mengubah host.

Prioritas: **P0** blocker sebelum autonomous/pilot berbayar terkait; **P1** wajib untuk MVP lengkap; **P2** peningkatan setelah MVP; **P3** opsional setelah bukti kebutuhan. Status: PARTIAL (fondasi ada, belum memenuhi target), MISSING (belum ditemukan dalam audit), UNKNOWN (bukti tidak cukup), OBSERVED (kondisi teramati, masih perlu tes). Tidak ada status production-ready.

## 2. Matriks gap dan traceability

| Gap | Target desain | Bukti aktual | Status / prioritas | Tindakan & kriteria penutupan | Plan / tes |
|---|---|---|---|---|---|
| G01 | Baseline Hermes native-first, rollback | EA04–06: tag v0.23.5, paket desktop, backup dirs | PARTIAL / P0 | Pin commit/runtime, backup konsisten, restore di area terpisah; tidak overwrite instalasi aktif | P01–P02 / AT10 |
| G02 | Worker sandbox, role scope, no secrets | EA03, EA10, EA16: local backend, WSL absen, Docker tidak ditemukan | MISSING / P0 | Sandbox/OS boundary, mount dan egress minimum, test cross-project/host/secrets; tidak cukup worktree | P04 / AT11–14, AT29 |
| G03 | Satu AI access boundary, atomic budget | EA13, EA18: middleware ada, native proxy forwarder; cost warning bukan cap | PARTIAL / P0 | Spike native middleware vs gateway; atomic reserve, settlement, bounded output, no bypass, fail-closed | P03, P05–P06 / AT08–09, AT18–20, AT26, AT31, AT33 |
| G04 | Provider trust, data policy, entitlement | EA07–08, EA17: tamsroute config, nous record, Codex source; paket lain belum teridentifikasi | PARTIAL / P0 | Daftar route terverifikasi, contract/terms, data classification, pricing dan usage; nonaktifkan route yang tidak lolos | P07–P08 / AT21, AT25, AT27–29 |
| G05 | Subscription-aware routing & fallback | EA08, EA14: chain native tersedia, tidak ada config eksplisit | PARTIAL / P0 dasar, P2 lanjutan | Satu retry owner, same-tier fallback, quota scope bersama, paid fallback approval, safe failback | P06, P08, P15 / AT21–34 |
| G06 | ASPRI dan dynamic Supervisor | EA06, EA12: profiles/skills ada; profile khusus belum ditemukan | PARTIAL / P1 | Role contracts, task brief, event-trigger; jangan beri agent hak admin. Test identitas dan handoff | P09–P10 / AT01–02 |
| G07 | Satu Kanban dispatch, DAG dan task dependencies | EA11–12: schema/graph source, 0 task snapshot | PARTIAL / P1 | Native board di pilot, DAG validator, map lifecycle; one dispatcher, tidak ada DB scheduler kedua | P03, P10 / AT02, AT10, AT16 |
| G08 | Junior First, early exit, cumulative failure budget | EA09: max turns 150; guardrails sebagian aktif | PARTIAL / P1 | Bounded attempts per tier, classify infra vs competency, progress/budget limit; MAX bukan tier keempat | P12 / AT03–06, AT22, AT30 |
| G09 | Protected Quality Gate, independent risk-based reviewer | EA09, EA12: review_dispatch true; workflow source | PARTIAL / P0 dasar, P1 lengkap | Verified completion terpisah dari developer done; evidence commit/test version; independent QA and merge | P10–P12 / AT07 |
| G10 | Crash recovery, idempotency, bounded events | EA11–12: leases, receipts, task events, hooks tersedia secara struktur | PARTIAL / P0 dasar | Validate lifecycle/lease/recovery semantics; outbox/reconcile dan anti-duplicate; side-effect ambiguity pause | P05, P10, P13 / AT10, AT16, AT30 |
| G11 | Context efficiency dan komunikasi | EA09: compression aktif; auto-decompose/subscription default true | PARTIAL / P1 | Per task relevant context; supervisor single planner; batasi wakeups; auxiliary tracked | P09–P10, P14 / AT01, AT19 |
| G12 | Model registry, capability dan cost-per-success | EA07, EA11, EA17: satu custom model dan session usage table; kontrak belum diuji | PARTIAL / P1 dasar, P2 optimalisasi | Candidate pricing dan provenance, benchmark per cohort, actual model ID, token/cache settlement | P07–P08, P15 / AT18, AT25–26, AT32 |
| G13 | Hierarchical memory dan controlled learning | EA06: memories/skills, 86 SKILL.md; belum audit isi/akses | PARTIAL / P1 project docs, P2 learning | Scoped knowledge, provenance, review, versioned skill lifecycle; no automatic security policy changes | P14, P16 / AT11, AT17 |
| G14 | Mission Control dan remote access | EA15: dashboard/auth code ada; effective auth/listeners belum diuji | PARTIAL / P0 basic controls, P2/P3 UI | Local dashboard first, authenticated control service, route editor, evidence/cost reports, private remote access after security gate | P05, P17 / AT14–15, AT18, AT34 |
| G15 | Emergency stop, protected approvals | EA18: belum terbukti; MCP reload confirm false | UNKNOWN / P0 | Owner-bound approval, single use, stop dispatch/request incl quota; revoke, audit, recovery | P05–P06 / AT14–15, AT20, AT23, AT33–34 |
| G16 | Resource management | EA01, EA19: 6c/12t, 23.73 GiB RAM, 7.81 GiB free sesaat | PARTIAL / P1 | Start one technical worker, measure baseline, limit max 3 after tests; pause/backpressure | P04, P13, P18 / AT10, AT09 |
| G17 | Existing installation & plugin integrity | EA04–06, EA12: Superpowers/RTK directories, no effective inventory | UNKNOWN / P0 | Review installed plugins, versions, permissions/compatibility, pin source; no changes to original config | P01–P03 / AT13, AT19–20 |

## 3. Native vs custom boundary

| Capability | Pilihan implementasi awal | Syarat untuk dipertahankan |
|---|---|---|
| Runtime, profile, skills, memory | Native + konfigurasi pilot | Kontrak versi lokal teruji, OS boundary independen |
| Task lifecycle, DAG, claim, dispatch | Native Kanban + adapter | Satu otoritas transisi/dispatch; tidak direct write ke DB |
| QA/review | Native downstream card + protected gate | Worker tidak bisa memalsukan gate atau bypass dependency; jika gagal, evaluasi same-card, bukan keduanya |
| Model resolution/fallback | Native jika dikontrol oleh policy | Tidak ada double retry atau direct provider bypass; pilih satu retry owner |
| Auth/OAuth | Adapter resmi/berwenang native jika dapat dibatasi | Tidak ada token OAuth ke pihak yang tidak berwenang; semua guard berlaku |
| AI gateway | Native middleware spike, LiteLLM/adapter minimal alternatif | Atomic reservation, all calls, fail-closed, no egress bypass, test billing/usage |
| Ledger, budget/route policy, approvals | Custom deterministic service | Protected store, separate identity, idempotency |
| Security | OS/container/network + custom policy | Profile/worktree bukan isolasi keamanan; no raw secrets in worker |
| Dashboard | Native + extension atau sidecar | Auth teruji, tidak expose langsung ke internet |
| Knowledge/learning | Native storage/skills + custom validation | Scope, provenance, rollback; no unreviewed global promotion |

Gateway bukan harus satu HTTP process untuk setiap protokol: OAuth native yang sah dapat menjadi adapter boundary ekuivalen. Bila tidak dapat menegakkan pre-request guard, jalur tidak boleh dipakai otomatis. Native proxy lokal bukan pengganti full gateway. LiteLLM adalah kandidat, bukan keputusan final atau jaminan hard cap; PostgreSQL/fitur berlisensi dievaluasi jika kandidat membutuhkannya.

## 4. Risiko dan mitigasi operasional

| Risiko | Severity | Trigger / deteksi | Mitigasi & pemilik |
|---|---|---|---|
| Direct provider bypass / biaya ganda | Kritis | Request tanpa correlation/reservation | Egress deny, one retry owner, reconciler, block paid traffic; Control Plane |
| Credential atau data project bocor | Kritis | Test canary keluar sandbox/ke route dilarang | Scoped mount, broker, provider allowlist, revoke/quarantine; Security/Owner |
| False completion | Kritis | Task done tanpa evidence | Protected merge, independent tests, feature gate; QA |
| Provider subscription overage | Tinggi | Unknown quota, 429, usage tidak lengkap | Shared scope, reserve, paid fallback opt-in; Gateway/Owner |
| Supervisor rencana buruk | Tinggi | DAG invalid, scope drift, test tidak representatif | Schema validation, plan review, adaptive planner; Supervisor |
| Worker crash/duplikasi | Tinggi | Lease stale, timeout ambigu | Idempotency, reconcile/checkpoint; Control Plane |
| Overengineering | Tinggi | Custom scheduler/dashboard mendahului pilot | MVP-first; decision record untuk tambahan service; Owner |
| Native version drift | Tinggi | Contract test gagal setelah update | Pin baseline, separate test environment, manual migration approval; Maintainer |
| RAM contention | Menengah | Peak memory, browser/build OOM | Conservative concurrency, backpressure, measure; Operator |
| Knowledge poisoning | Tinggi | Skill baru tanpa provenance | Draft → validate → experiment → activate/rollback; Knowledge Manager |

## 5. Decision records yang masih terbuka

| ID | Keputusan | Usulan / bukti yang dibutuhkan | Kapan / siapa |
|---|---|---|---|
| D01 | Persetujuan seluruh Master Design v0.2 + plan | RV01–13 masih usulan; RV14 sudah disetujui | Sebelum implementasi; Owner |
| D02 | Lokasi pilot/repo/storage & backup | D: kandidat; jangan pindahkan Hermes; kapasitas dan ACL diverifikasi | P01–02; Owner |
| D03 | Sandbox & deployment | Windows + WSL2/container kandidat; uji integration dan egress; alternatif remote isolated worker | P04; Owner setelah spike |
| D04 | Gateway & ledger | Native middleware vs LiteLLM/minimal proxy; SQLite satu host kandidat; Postgres bila diperlukan | P03–06; Maintainer + Owner |
| D05 | Provider/paket token | Identitas tamsroute contract, paket token belum diketahui, Plus/Codex entitlement dan terms | P07; Owner (tanpa mengirim secrets ke chat) |
| D06 | Anggaran dan reserve | Nilai IDR per global/project/task/attempt, provider, quota reserve; paid fallback cap; no auto-topup | Sebelum paid test; Owner |
| D07 | Role/model pool | GLM Flash Junior, DeepSeek V4 Pro Senior candidate, GPT/Opus Professional; benchmark capability/price | P08/P15; Supervisor/Owner |
| D08 | Review pattern | Downstream QA default proposal; same-card bila lebih enforceable | P03/P10; QA/Maintainer |
| D09 | Concurrency dan retry | Start 1 worker, upper target 3; max 2 attempts/tier, 5 message exchanges usulan; timeout/lease/budget final belum ditentukan | P12–13; Owner |
| D10 | Pilot project dan scope | Repo sintetis disposable; tidak gunakan data PPDB/Moodle nyata | Sebelum P10; Owner |
| D11 | Retention dan remote access | Local-only awal; retention log/evidence/backup, ACL dan private access | P02/P17; Owner |

## 6. Definisi penutupan gap

Gap ditutup hanya bila bukti test yang terkait tersedia pada baseline versi yang dipin; report mengikat commit/config hash, route, test version, timestamp, actual outcome dan artifact ref. SKIP/UNKNOWN tidak dihitung PASS. Perubahan policy/adapter/runtime yang memengaruhi bukti memicu regression. P0 terkait paid/autonomous pilot wajib tertutup sebelum fitur itu diaktifkan, kecuali bagian yang secara eksplisit tidak termasuk scope pilot dan diblokir secara teknis. Tidak ada pengecualian melalui prompt agent.

**Urutan rekomendasi:** approval → preserve baseline → mock/contract tests → isolation and enforcement → approved route smoke → single-project pilot → escalation/recovery → optimization → dashboard/learning/scale. Detail ada di Implementation Plan. Tidak ada gap yang ditutup hanya dengan dokumen ini.
