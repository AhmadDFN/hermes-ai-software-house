# NEXT-STEPS

## Menunggu persetujuan Owner (P04 tidak dimulai otomatis)

1. A1 untuk P04: persetujuan instalasi WSL2 (reboot) + network/mount policy — lihat docs/reports/P04-SANDBOX-PROPOSAL.md
2. A2/A3: identifikasi paket token Owner + kontrak tamsroute — clear B-03, B-08
3. D12: pin superpowers revision
4. D14: ratifikasi teknis ADR 003-005 (setelah bukti P04-P10)

## P04 (setelah A1)

1. Instalasi WSL2 + konfigurasi network/mount policy
2. Sandbox canary tests (traversal, credential, egress, subprocess)
3. Satu synthetic worker tanpa real-provider access
4. Runtime verification approvals.mode (B-01)
5. Role profiles pilot setelah sandbox aman

## Housekeeping

- Repo git belum ada commit pertama — commit setelah Owner persetujuan
- Backup P02 (PRIVATE) dipertahankan sampai P04 selesai
- BudgetLedger regression documented — target P06 untuk hard cap implementation
