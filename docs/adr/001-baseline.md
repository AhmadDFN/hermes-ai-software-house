# ADR 001 — Baseline Instalasi Hermes & Scope Project

- **Status:** ACCEPTED (baseline tercatat; keputusan arsitektur mengikuti Master Design v0.2 + koreksi review)
- **Tanggal:** 2026-12-01
- **Work package:** P01
- **Bukti:** `docs/evidence/baseline.json`, `docs/evidence/plugins.json`, `docs/evidence/source-files.json`

## Konteks

Project Hermes AI Software House membutuhkan baseline terpin dari instalasi Hermes aktif sebelum
perubahan apa pun (P02 backup, P03 spike, dst.). Baseline harus reproducible, bebas secret, dan
membedakan EXPLICIT config vs DEFAULT source code.

## Keputusan

1. **Baseline = Hermes v0.23.5, commit a428f5344f777ccafe389c79d5b09384abef1437.**
   Runtime determination: `hermes --version` melaporkan "local a428f5344f77" — desktop app
   menjalankan source checkout yang sama. **Tidak ada runtime mismatch.** Source git status: clean.
2. **Semua perubahan project hanya di repository project** (`D:\dany-hermes-ai-house`) dan lokasi
   pilot/backup yang diotorisasi. Instalasi Hermes diperlakukan read-only.
3. **Secrets tidak pernah dibaca nilainya.** auth.json / .env / vault hanya dicek keberadaannya.

## Temuan Material untuk Arsitektur

1. **`kanban.max_in_progress` efektif = None → NO CAP di Windows** (MemTotal tidak terbaca).
   Wajib di-set eksplisit di profile pilot (kandidat: 1-2) sebelum autonomous dispatch aktif.
2. **`kanban.auto_decompose` dan `auto_subscribe_on_create` efektif = True (DEFAULT).**
   Risiko duplikasi Supervisor dan pemborosan token (auxiliary LLM call per triage task, hingga 3/tick).
   Wajib nonaktif di profile pilot.
3. **Tidak ada `fallback_providers` dikonfigurasi.** Tamsroute adalah single point of failure.
   Konfigurasi fallback = keputusan Owner (A2/A3).
4. **`approvals.mode` tidak eksplisit** — diasumsikan default `smart` dari dokumentasi (PARTIAL);
   cron/single-query/unattended diasumsi `deny`. Verifikasi runtime di P03.
5. **Plugin:** rtk-rewrite 1.0.1 (pinned, fails open); superpowers 7.0.2 (**tidak pinned** — drift risk).
6. **PyYAML tidak tersedia di Python bundled Hermes** — tooling custom tidak boleh mengandalkannya
   tanpa persetujuan instalasi.
7. **Git berubah 2.45.2 → 2.56.1 sejak audit lama** — environment tidak statis; baseline ini
   menggantikan angka audit untuk Git.
8. **Kanban schema native sudah mengandung seluruh primitif yang dibutuhkan desain:**
   dependency DAG (task_links), claim/lease (claim_lock + expiry + heartbeat), per-task
   model/provider override, completion_contract, goal_mode, idempotency_key, failure tracking,
   event log, notify subs dengan last_event_id. Ini memperkuat arsitektur Native-First.

## Konsekuensi

- P02 (backup) dapat berjalan dengan baseline ini.
- P03 spike fokus ke: middleware coverage, plugin hook enforcement (incl. failure mode superpowers
  pre_llm_call), proxy/egress contract, dan fallback configuration semantics.
- Perubahan config Hermes (max_in_progress, auto_decompose, fallback) BUKAN bagian P01 dan hanya
  boleh dilakukan pada **profile pilot** setelah dibuat (P02+), bukan pada config root.

## Keputusan yang masih terbuka

Lihat `DECISIONS.md` (D01-D11 + tambahan baru: D12 pin superpowers, D13 fallback config, D14
approval mode runtime verification).
