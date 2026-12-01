# Native Configuration Plan — Roadmap N01–N09

- **Status:** N01–N06 selesai sesuai scope. N06: config keenam profile dan board pilot diterapkan (OFFLINE_VERIFIED). N07 runtime smoke menunggu Owner.
- **Tanggal:** 2026-12-01
- **Acuan:** MASTER-DESIGN v0.4, NATIVE-CAPABILITY-MATRIX
- **Pivoted from:** IMPLEMENTATION-PLAN P04–P18 (superseded/deferred)

## Approval gate per fase

| Fase | Approval | Mengubah instalasi Hermes? | Mengubah host? |
|---|---|---|---|
| N01 | Tidak (read-only) | Tidak | Tidak |
| N02 | A1-lite: persetujuan membuat profile | YA (profiles dir baru; config per-profile) | Tidak |
| N03 | A1-lite: persetujuan menulis SOUL.md per-profile | YA (file profile) | Tidak |
| N04 | A1-lite: persetujuan membuat skill | YA (skills dir profile) | Tidak |
| N05 | Evaluasi read-only + draft + koreksi dokumen/skill | Hanya koreksi terbatas skill organisasi; tanpa install/aktivasi | Tidak |
| N06 | A1-lite: config keenam profile + board pilot kosong | Config per-profile via CLI; board ai-house-pilot; runtime NOT RUN | Tidak |
| N07 | Izin Owner per langkah; A2/A3 sesuai operasi provider | Bertahap; dispatch hanya setelah gate Kanban | Tidak (supervised) |
| N08 | Tidak (read + reports) | Tidak | Tidak |
| N09 | Persetujuan terpisah (masa depan) | YA | YA (VPS/cloud) |

---

## N01 — Native Configuration Audit

**Tujuan:** Verifikasi read-only kondisi native aktual untuk konfirmasi capability matrix dan identifikasi config keys yang perlu diset untuk N02–N06.

**Fitur native yang digunakan:** CLI (`hermes config`, `hermes profile list`, `hermes kanban boards`), filesystem read-only.

**Langkah (CLI/YAML):**
1. `hermes config` (read current effective config, non-secret)
2. `hermes profile list` (verifikasi profiles yang ada)
3. `hermes kanban boards` (verifikasi boards)
4. Baca config_defaults.py untuk effective defaults (sudah dilakukan di P01; verifikasi ulang)
5. Verifikasi `delegation.*` section di config (model/provider/backend/max_concurrent_children)
6. Verifikasi `auxiliary.*` routing (kanban_decomposer, goal_judge, dll.)
7. Verifikasi `approvals.mode` effective (B-01)
8. Verifikasi dashboard profile create capability via docs (GUI create belum diverifikasi runtime)

**Acceptance criteria:**
- AC-N01-1: Effective config keys untuk delegation, auxiliary, kanban, approvals tercatat dengan status VERIFIED/SOURCE/PARTIAL
- AC-N01-2: profiles yang ada terverifikasi (saat ini hanya default)
- AC-N01-3: boards yang ada terverifikasi (saat ini kosong/0 tasks)
- AC-N01-4: Capability matrix diperbarui berdasarkan temuan N01
- AC-N01-5: Tidak ada perubahan pada instalasi Hermes

**Risiko:** approvals.mode PARTIAL (B-01); delegation config belum ada di config root (default inherit).

**Approval:** Tidak (read-only).

---

## N02 — Organization Profiles

**Tujuan:** Design dan dry-run konfigurasi profile untuk ASPRI, Supervisor, Frontend, Backend, Tester, Reviewer, Documentation. Tentukan role mana yang perlu profile permanen vs subagent.

**Fitur native yang digunakan:** `hermes profile create/describe/show`, per-profile config.yaml, per-profile SOUL.md.

**Lokasi konfigurasi:** `~/.hermes/profiles/<name>/config.yaml` + `SOUL.md` + `skills/` + `memories/`.

**GUI jika tersedia:** Dashboard → profile switcher → create (belum diverifikasi; N01 akan konfirmasi). Alternatif CLI: `hermes profile create <name>`.

**Pertanyaan desain:**
- ASPRI: profile permanen atau main session dengan SOUL.md global?
- Supervisor: profile permanen atau subagent dari ASPRI?
- Frontend/Backend: profile per-domain (junior default) dengan eskalasi via `set-model`? Atau profile per-tier?
- Reviewer: profile permanen distinct (credential/terminal policy terpisah)?
- Documentation/Knowledge: profile atau subagent/aux?

**Usulan awal (draft, per Owner approval):**

| Profile | Permanen? | Model default | Provider | Rationale |
|---|---|---|---|---|
| aspri | YA | glm-5.2 (main) | tamsroute | Main session identity |
| supervisor | Subagent dari aspri | (inherit or reasoning) | (inherit) | Planning; ringan |
| frontend | YA | glm-5.3-flash | tamsroute | Junior default; escalate via set-model |
| backend | YA | glm-5.3-flash | tamsroute | Junior default; escalate via set-model |
| tester | YA | glm-5.3-flash | tamsroute | Junior/Senior |
| reviewer | YA | (strong reasoning) | tamsroute/anthropic | Distinct credential/skill; /review native |
| documentation | Subagent | glm-5.3-flash | tamsroute | Ringan |
| knowledge | Skill/aux | — | — | Bukan profile; curator + memory |

**Acceptance criteria:**
- AC-N02-1: Setiap role punya config yang jelas (profile atau subagent atau aux)
- AC-N02-2: Eskalasi tanpa penggandaan profile (set-model per task, bukan profile per tier)
- AC-N02-3: Reviewer profile distinct dari developer profile
- AC-N02-4: Dry-run config (YAML draft, belum diaktifkan) tersimpan di repo project
- AC-N02-5: Tidak ada profile dibuat tanpa persetujuan

**Risiko:** Membuat profile = mengubah hermes home (A1-lite). Credential isolation antar profile belum diverifikasi (B-11 sandbox deferred). Profile routes share credentials — jangan list profile yang tidak boleh share.

**Approval:** A1-lite.

---

## N03 — SOUL.md & Role Instructions

**Tujuan:** Tulis SOUL.md per-profile dan AGENTS.md update untuk role instructions.

**Fitur native:** Per-profile SOUL.md (identity), AGENTS.md (project rules).

**Lokasi:** `~/.hermes/profiles/<name>/SOUL.md` + project `AGENTS.md`.

**GUI:** Tidak langsung; via dashboard config editor atau file system. CLI: edit file langsung.

**Acceptance criteria:**
- AC-N03-1: SOUL.md per-role mendefinisikan identity, tanggung jawab, batasan
- AC-N03-2: AGENTS.md diperbarui untuk v0.3 (pivoted)
- AC-N03-3: Tidak ada credential dalam SOUL.md/AGENTS.md
- AC-N03-4: SOUL.md bukan security boundary (batasan C1 tetap berlaku)

**Risiko:** SOUL.md dianggap sebagai security boundary — jangan. Instrumen: supervised execution.

**Approval:** A1-lite.

---

## N04 — Skills & Shared Knowledge

**Tujuan:** Map skills yang tersedia (86 global + superpowers), identifikasi skill yang perlu dibuat/diaktifkan untuk AI Software House workflow.

**Fitur native:** Skills loader, `hermes skills install`, custom skill creation.

**Lokasi:** `~/.hermes/skills/` (global) atau `~/.hermes/profiles/<name>/skills/` (per-profile).

**Skills yang relevan:**
- superpowers: brainstorming, writing-plans, systematic-debugging, TDD, verification-before-completion, requesting-code-review, executing-plans, using-git-worktrees — semua tersedia
- autonomous-ai-agents: claude-code, codex, computer-use, hermes-agent — tersedia
- software-development: codebase-inspection, dogfood, e2e-testing, github, spike, systematic-debugging, test-driven-development — tersedia
- Custom skill yang mungkin perlu dibuat: AI House workflow (dispatch → review → complete), role-specific instructions

**Acceptance criteria:**
- AC-N04-1: Inventory skill yang relevan untuk AI Software House terpetakan
- AC-N04-2: Skill yang perlu dibuat diidentifikasi (draft, tidak dibuat tanpa persetujuan)
- AC-N04-3: superpowers pin status (B-02) dievaluasi

**Risiko:** Skill overload context (86 skills). Progressive context loading penting.

**Approval:** A1-lite (untuk skill creation di profile).

---

## N05 — Advanced Delegation Evaluation

**Tujuan:** Evaluasi official plugin `advanced-delegation` untuk model_map dan profile_routes.

**Fitur native (PLUGIN):** `delegation.backend: model_map` atau `profile_routes`.

**Lokasi:** draft docs/drafts/N05-profile-overlays.yaml. Plugin sudah ada; tidak diinstal ulang.

**GUI:** `hermes delegation config` (CLI) atau `/delegation` slash command (chat).

**Evaluasi:**
- model_map: pilihan untuk route "economical" (GLM Flash) vs "reasoning" (strong model) vs "plus" (Codex)
- profile_routes: subagent berjalan sebagai profile — model/credential/SOUL/skills/terminal terpisah
- Satu backend per skema sesi. Profile route memakai resolver milik target; shared login tetap mungkin, bukan sandbox. Tier persisten dipilih pada kartu Kanban.
- Compatibility: v0.23.5 ≥ 0.22.5 (compatible)

**Acceptance criteria:**
- AC-N05-1: Trade-off model_map vs profile_routes terdokumentasi
- AC-N05-2: Konfigurasi draft (YAML, tidak diaktifkan) tersimpan di repo project
- AC-N05-3: Plugin tidak dipasang tanpa persetujuan Owner
- AC-N05-4: Jika dipasang, profile_routes hanya list profile yang aman untuk share credentials

**Risiko:** ketersediaan provider, tool, MCP dan akses file efektif belum terbukti untuk worker. Periksa sebelum aktivasi.

**Approval:** Evaluasi N05 diizinkan; aktivasi, N06 dan smoke memerlukan persetujuan terpisah.

---

## N06 — Native Kanban Workflow

**Tujuan:** Design Kanban board dan workflow untuk AI Software House: board structure, dispatch policy, review gate, completion contract.

**Fitur native:** `hermes kanban init/boards/create/swarm/link/set-model/request-review/complete`, config keys per-profile.

**Lokasi:** kanban.db (shared) + config per-profile (`kanban.*`).

**Config keys pilot (per-profile):**
- `kanban.max_in_progress: 2` (clear B-04)
- `kanban.auto_decompose: false` (clear B-05)
- `kanban.auto_subscribe_on_create: false` (clear B-06)
- `kanban.review_dispatch: true` (native; H3: tetap perlu disiplin alur)
- `kanban.failure_limit: 2`

**Workflow design (downstream QA card):**
1. Supervisor creates task → triage → decompose (manual or supervised)
2. Task ready → dispatch to developer profile (junior default)
3. Developer complete → opens QA card (downstream)
4. QA card assigned to reviewer profile (distinct)
5. Reviewer request-changes → back to developer; or approve → completion_contract (SHA + test version + reviewer identity)
6. Downstream dependency promotes only after QA card done

**Acceptance criteria:**
- AC-N06-1: Board structure terdefinisi (satu board vs per-domain)
- AC-N06-2: Config keys pilot terdokumentasi
- AC-N06-3: Reviewer != developer policy terdefinisi (native or gate)
- AC-N06-4: Completion contract binding (SHA + test version + reviewer)
- AC-N06-5: Dry-run (tidak diaktifkan tanpa persetujuan)

**Risiko:** H3 (complete_task accepts ready+review; request_review can reassign same card). H1 (no hard budget). Sandbox deferred (B-11).

**Approval:** A1-lite.

---

## N07 — Controlled Pilot Project

**Tujuan:** Validasi bertahap dalam N07 dengan fixture sintetis dan supervisi Owner; end-to-end hanya setelah langkah sebelumnya memenuhi gate masing-masing.

1. **Standalone ASPRI:** Sesi Desktop baru, percakapan sintetis, identitas/mode/biaya/pengenalan proyek/STOP-handoff; tanpa aksi proyek atau delegasi. Verifikasi roster minimum dan batas route sebelum kirim. Saat ini NO-GO.
2. **Native Project Management:** Uji pengenalan, reuse, pemisahan Main Office dan Project Room; jangan dispatch.
3. **Supervisor Consultation:** Konsultasi sementara sesudah pembatasan parent/child dan route dibuktikan serta guard boleh dibuka secara terpisah.
4. **Specialist Execution:** Satu specialist dalam workspace sintetis, task/revisi/tier terukur; belum menjalankan worker Kanban.
5. **Native Kanban dan Independent Quality Gate:** Pastikan pemilik dispatcher, kontrak penyelesaian dan reviewer independen sebelum board/worker diaktifkan dengan izin.
6. **Full Organization Workflow:** Uji end-to-end setelah langkah 1–5 lulus; satu jalur persisten, tanpa eksekusi ganda.

T01–T19 tetap target coverage di `reports/N05-ADVANCED-DELEGATION-EVALUATION.md`, bukan satu batch wajib. Rencana validasi minimum historis N06 bukan izin menjalankan beberapa skenario sekaligus.

**Prasyarat:** N02–N06 selesai dan disetujui; gate Owner per langkah. Untuk provider, konfirmasi entitlement/quota dan izin A2/A3 sesuai operasi; tanpa izin provider gunakan mock/dry-run. Worker dan unarchive memerlukan izin terpisah.

**Acceptance criteria:**
- AC-N07-1: Satu task end-to-end: create → dispatch → developer → QA → reviewer → complete
- AC-N07-2: Reviewer != developer pada task yang sama
- AC-N07-3: Completion contract terikat SHA + test version
- AC-N07-4: Tidak ada autonomous worker tanpa supervision
- AC-N07-5: Token usage dan biaya dilacak manual (no hard cap)

**Risiko:** Tanpa sandbox (B-11), worker berjalan di host yang sama. Batasi pada workspace sintetis, human approval, supervised.

**Approval:** Owner supervision + A2/A3.

---

## N08 — Evaluation & Optimization

**Tujuan:** Evaluasi hasil pilot, optimalkan config, ukur token usage dan kualitas.

**Fitur native:** state.db session_model_usage, `hermes kanban stats`, dashboard, logs.

**Acceptance criteria:**
- AC-N08-1: Token usage per role/task terukur (manual atau via state.db query)
- AC-N08-2: Kualitas output dievaluasi (reviewer feedback)
- AC-N08-3: Config optimization recommendations terdokumentasi
- AC-N08-4: GLM First economics dievaluasi

**Approval:** Tidak (read + reports).

---

## N09 — Optional Cloud Migration

**Tujuan:** Migrasi konfigurasi ke Linux VPS atau remote Hermes Gateway (masa depan).

**Fitur native:** `hermes profile export/import`, config portability.

**Acceptance criteria:**
- AC-N09-1: Konfigurasi portabel terbukti (export/import)
- AC-N09-2: Cloud target terdefinisi (VPS spec, provider)
- AC-N09-3: Deployment plan terdokumentasi

**Risiko:** Host change, infrastruktur cost, remote gateway compatibility.

**Approval:** Persetujuan terpisah (masa depan).

---

## Pisahan kemampuan

| Kemampuan | Sudah diverifikasi | Source code | Plugin | Belum tersedia |
|---|---|---|---|---|
| Profile lifecycle | YA (CLI) | YA | — | — |
| SOUL.md per-profile | — | YA | — | GUI create unverified |
| Kanban lifecycle | YA (CLI) | YA | — | Review gate binding custom |
| Delegation default | YA | YA | — | — |
| Model routes / profile routes | — | — | advanced-delegation | Plugin tercatat enabled, backend default; dua backend alternatif tidak diaktifkan |
| /review command | — | YA (docs) | — | Belum dieksekusi |
| Hard budget enforcement | — | — | — | NONE native |
| Sandbox isolation | — | — | — | NONE (deferred) |
| Fallback chain | YA (CLI) | YA | — | Default memiliki satu entry menurut N01; per-role belum diuji |
| Credential pools | — | YA (docs) | — | NOT CONFIGURED |
| Dashboard | YA | — | — | Profile create via GUI unverified |
