# P04 Sandbox Proposal — Worker Isolation Options

- **Status:** PROPOSAL (planning only, no implementation)
- **Tanggal:** 2026-12-01
- **Prasyarat:** A1 (host change approval) — belum diberikan untuk P04

## Konteks

P04 target: satu synthetic worker tanpa real-provider access. Host: Windows 11 Home, RAM ~24 GB, Intel i5-11400H. WSL belum terpasang, Docker tidak ditemukan. Hermes terminal backend = local (worker berjalan di host yang sama dengan instalasi aktif).

## Tiga Pilihan

### A. WSL2 + container runtime

| Kriteria | Penilaian |
|---|---|
| Filesystem isolation | BAIK — Linux filesystem terpisah dari Windows |
| Network/DNS isolation | BAIK — iptables/DNS dapat dibatasi; Windows host terpisah |
| Credential isolation | BAIK — credential tidak pernah masuk WSL; iron-proxy/native proxy inject dari host |
| Subprocess restrictions | BAIK — cgroups/seccomp tersedia di Linux |
| CPU/RAM/disk limits | BAIK — cgroups v2 |
| Windows integration | SEDANG — /mnt/c accessible (risiko); perlu mount policy |
| Hermes compatibility | SEDANG — Hermes berjalan di Windows; worker via WSL memerlukan adapter |
| Maintenance | SEDANG — WSL2 update, kernel update |
| Setup cost | TINGGI — instalasi WSL2 + Docker/containerd; reboot required |
| Rollback | MUDAH — `wsl --unregister` |
| Deny-by-default proof | BAIK — iptables DROP + seccomp dapat dibuktikan via canary |

**Risiko:** Instalasi WSL2 memerlukan reboot, perubahan host, dan Windows feature activation. Pada Windows Home SL, WSL2 didukung tetapi Hyper-V tidak penuh. /mnt/c mount default dapat membuka akses ke host files.

### B. Dedicated Linux virtual machine (Hyper-V/VMware/VirtualBox)

| Kriteria | Penilaian |
|---|---|
| Filesystem isolation | SANGAT BAIK — VM terpisah penuh |
| Network/DNS isolation | SANGAT BAIK — NAT/host-only adapter, firewall VM |
| Credential isolation | SANGAT BAIK — credential hanya di host; VM tidak punya akses |
| Subprocess restrictions | SANGAT BAIK — cgroups/seccomp/AppArmor |
| CPU/RAM/disk limits | SANGAT BAIK — VM resource allocation eksplisit |
| Windows integration | RENDAH — VM terpisah; sharing file memerlukan SSH/SCP/SMB |
| Hermes compatibility | RENDAH — Hermes di Windows, worker di Linux VM; perlu SSH dispatch adapter |
| Maintenance | TINGGI — OS update VM, snapshot management |
| Setup cost | TINGGI — install VM, Linux OS, configure; RAM ~4-8GB untuk VM |
| Rollback | MUDAH — snapshot/restore VM |
| Deny-by-default proof | SANGAT BAIK — firewall VM + canary |

**Risiko:** Windows Home SL tidak mendukung Hyper-V penuh. VirtualBox/VMware Workstation Player tersedia gratis tetapi membebani RAM (24GB host - 4-8GB VM = 16-20GB untuk Hermes+host). SSH dispatch adapter memerlukan custom development.

### C. Dedicated remote Linux worker (cloud/VPS)

| Kriteria | Penilaian |
|---|---|
| Filesystem isolation | SANGAT BAIK — mesin terpisah penuh |
| Network/DNS isolation | SANGAT BAIK — security group/firewall cloud |
| Credential isolation | SANGAT BAIK — credential hanya di host lokal; remote worker tidak punya akses |
| Subprocess restrictions | SANGAT BAIK — cgroups/seccomp/AppArmor |
| CPU/RAM/disk limits | SANGAT BAIK — sesuai instance type |
| Windows integration | TIDAK ADA — worker di mesin terpisah; hanya via SSH/API |
| Hermes compatibility | RENDAH — Hermes di Windows; worker remote memerlukan SSH dispatch + kanban remote board |
| Maintenance | TINGGI — OS update, security patch, cost monitoring |
| Setup cost | SEDANG — VPS murah (~$5-20/bulan); tapi SSH adapter development |
| Rollback | MUDAH — destroy instance |
| Deny-by-default proof | SANGAT BAIK — security group DENY ALL + canary |

**Risiko:** Biaya berulang, latency jaringan, dependency pada provider cloud. SSH dispatch adapter custom development. Kanban remote board belum diuji.

## Rekomendasi

**Rekomendasi: A (WSL2) sebagai pilihan utama dengan syarat A1.**

Alasan:
1. Isolasi filesystem/network/credential memadai untuk pilot satu worker
2. Rollback paling mudah (`wsl --unregister`)
3. Windows integration lebih baik daripada VM/remote untuk Hermes compatibility
4. RAM headroom cukup (24GB - ~2GB WSL2 = ~22GB untuk Hermes+host)
5. Deny-by-default dapat dibuktikan via iptables + seccomp + canary

**Mitigasi risiko A:**
- Mount policy: hanya mount task workspace tertentu, bukan /mnt/c seluruhnya
- Network: iptables DROP untuk semua kecuali 127.0.0.1 dan endpoint yang diotorisasi
- Credential: iron-proxy/native proxy dari host; worker hanya memegang opaque token
- Hermes compatibility: worker profile via `hermes -p <profile> chat -q` di WSL environment

**Alternatif jika A tidak disetujui:** C (remote VPS) — isolasi terbaik tetapi memerlukan SSH adapter development dan biaya berulang. B (VM) kurang disarankan karena beban RAM pada Windows Home.

## Yang Memerlukan A1

- Instalasi WSL2 (Windows feature activation, reboot)
- Konfigurasi network/mount policy di WSL
- Tidak ada perubahan instalasi Hermes aktif
- Tidak ada instalasi Docker/LiteLLM/dependency tambahan di host

## Acceptance Tests P04

- Canary: worker tidak dapat membaca C:\Users\ASUS\AppData\Local\hermes\ (traversal test)
- Canary: worker tidak dapat membaca .env, auth.json, vault
- Canary: worker tidak dapat connect ke endpoint provider eksternal (deny-by-default)
- Canary: worker tidak dapat spawn process di host Windows
- Resource limit: CPU/RAM/disk monitor pada satu worker
- Stop-on-failure: worker crash tidak menyebabkan Hermes host crash
- Workspace isolation: worker hanya mengakses task workspace yang ditugaskan

## Rollback Plan

- `wsl --unregister <distro>` menghapus WSL environment sepenuhnya
- Hermes instalasi tidak terpengaruh (read-only)
- Pilot repo dapat dihapus independen
- Backup P02 tetap tersedia

## Tindakan host yang memerlukan persetujuan A1

1. `wsl --install -d Ubuntu` (atau distro lain) — memerlukan reboot
2. Konfigurasi WSL network policy (iptables)
3. Konfigurasi WSL mount policy (/etc/wsl.conf)
4. Tidak ada perubahan pada Hermes config/source/plugin/service
