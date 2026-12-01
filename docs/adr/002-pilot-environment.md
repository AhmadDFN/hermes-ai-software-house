# ADR 002 — Lingkungan Pilot & Backup

- **Status:** ACCEPTED
- **Tanggal:** 2026-12-01
- **Work package:** P02

## Konteks

Instalasi Hermes aktif perlu dilindungi sebelum native integration spike (P03). Backup konsisten + restore test + pilot terisolasi diperlukan sebagai perlindungan data dan sandbox eksperimen.

## Keputusan

1. **Backup lokasi:** `C:\Users\ASUS\hermes-ai-house-backups\p02-20261201-120335\` — di luar repo Git, di bawah user profile (default ACL terbatas, tanpa perubahan permission sistem).
2. **Backup metode:** SQLite online backup API untuk 4 database (state.db, kanban.db, projects.db, cron/executions.db) — konsisten meski Hermes aktif menulis. File copy untuk skills/, plugins/, memories/, SOUL.md.
3. **Exclusion (non-secret backup policy):** config.yaml, auth.json, .env, vault/, gateway-connections.json dikecualikan (secret-bearing). Config sudah dicover natively oleh Hermes di `backups/config/` (9 snapshot).
4. **Restore test:** di lokasi terpisah (cache/scratch). PRAGMA integrity_check OK semua 4 DB; SHA-256 cocok manifest. Kanban DB 0 tasks.
5. **Pilot repo:** `D:\dany-hermes-ai-house\pilot\` dengan .venv (Python 3.12, stdlib-only, tidak ada install dependency baru), fixtures (mock provider/profile/task/network policy), .gitignore di root untuk melindungi secret/DB/backup/memory/venv.
6. **Tidak ada perubahan pada instalasi Hermes asli.** Tidak ada install WSL/Docker/LiteLLM. Tidak ada restart service.

## Konsekuensi

- P03 boleh melanjutkan dengan mock tests di pilot/.venv tanpa jaringan provider.
- Restore dari backup hanya dilakukan pada lokasi terpisah; tidak akan restore ke live install tanpa persetujuan Owner.
