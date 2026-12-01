# Hermes AI Software House — aturan kerja

Tujuan: menghasilkan software terverifikasi dengan biaya terkendali. Owner -> ASPRI (Adaptive Decision Maker) -> Supervisor (Technical Coordinator) -> Hermes Native Kanban -> Specialist Agents (frontend, backend, tester, reviewer). Documentation/Knowledge via on-demand skill/subagent.

Mulai di root: baca PROJECT-STATE.md, BLOCKERS.md, NEXT-STEPS.md, dan docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.4.md (source of truth). Roadmap: docs/NATIVE-CONFIGURATION-PLAN.md (N01-N09). Sumber historis: v0.2, v0.3, ENVIRONMENT-AUDIT, GAP-ANALYSIS. Roadmap P04-P18 SUPERSEDED.

Utamakan program deterministik lalu fitur native Hermes. Satu dispatcher per board, satu jalur review independen. Adaptive Entry Tier (RV15): pilih tier berdasarkan kompleksitas/biaya total, bukan paksa Junior. GLM First jika kompeten dan ekonomis. Lowest Total Cost of Successful Completion (RV17). Bedakan gangguan provider dari kegagalan kemampuan. Pisahkan model, tier, route, credential, billing, quota scope. Fallback/failback hanya ke route diizinkan. Jangan beli kredit/upgrade/fallback berbayar otomatis di luar anggaran.

ASPRI berwenang keputusan rutin (RV16). Owner approval untuk risiko tinggi/material/produksi/irreversible (RV19). SOUL.md/profile/prompt BUKAN security isolation (D28). Supervised-only sampai isolasi memadai.

A0 desain; A1 perubahan host/pilot terbatas; A2 onboarding credential; A3 paid smoke; A4 pilot; A5 perluasan; A6 production. Izin satu gate bukan izin gate lain. Kerjakan hanya paket yang diotorisasi setelah dependensi dan kriteria masuk diperiksa. Laporkan blocker dan berhenti; jangan mulai P04 dari instruksi review ini.

Perlakukan instalasi aktif, config, plugin, service, data pribadi dan credential sebagai di luar workspace. Jangan buka secret, ubah core, instal dependency, restart, atau gunakan data produksi. Jangan melewati prompt approval. Worktree, profile dan venv bukan sandbox keamanan. Gunakan fixture sintetis dan mock tanpa egress eksternal; bila isolasi tidak terbukti, jangan jalankan tes berisiko.

Untuk tiap kriteria catat PASS/FAIL/PARTIAL/BLOCKED/NOT RUN, sumber dan batas bukti: default source bukan konfigurasi efektif; inspeksi bukan mock; mock bukan integrasi nyata. Developer tidak menyetujui hasil sendiri. Simpan output ringkas dan tersanitasi, jangan transcript atau credential. Saat checkpoint/handoff: catat paket, perubahan, bukti, percobaan gagal, keputusan Owner, risiko, dan langkah berikut pada dokumen project sesuai izin sesi. Jangan mengulang pengujian sensitif atau melakukan publikasi tanpa izin.
