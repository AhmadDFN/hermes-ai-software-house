# Hermes AI Software House — aturan kerja

Tujuan: menghasilkan software terverifikasi dengan biaya terkendali. Owner → ASPRI → Dynamic Supervisor Pool → Deterministic Control Plane → Dynamic Specialist Pool (frontend, backend, tester, independent reviewer, dokumentasi/knowledge).

Mulai di root: baca PROJECT-STATE.md, BLOCKERS.md, NEXT-STEPS.md, laporan review terbaru dan docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.3.md + docs/NATIVE-CONFIGURATION-PLAN.md (roadmap N01–N09). Sumber desain historis: docs/HERMES-AI-HOUSE-MASTER-DESIGN-v0.2.md, docs/ENVIRONMENT-AUDIT.md, docs/GAP-ANALYSIS.md. Roadmap lama P04–P18 SUPERSEDED. Jika bukti berbeda dari desain, catat versi, sumber dan dampaknya; minta keputusan Owner. Jangan menganggap status laporan lama sebagai approval.

Utamakan program deterministik lalu fitur publik native Hermes. Satu dispatcher per board, satu pemilik retry, satu jalur review independen. Junior First; GLM First bila kompeten dan ekonomis. Bedakan gangguan provider dari kegagalan kemampuan. Pisahkan model, tier, route, credential, billing dan quota scope. Fallback/failback hanya ke route yang diizinkan; reservasi kuota dan anggaran sebelum kirim. Jangan membeli kredit, upgrade, atau mengaktifkan fallback berbayar otomatis di luar anggaran.

A0 desain; A1 perubahan host/pilot terbatas; A2 onboarding credential; A3 paid smoke; A4 pilot; A5 perluasan; A6 production. Izin satu gate bukan izin gate lain. Kerjakan hanya paket yang diotorisasi setelah dependensi dan kriteria masuk diperiksa. Laporkan blocker dan berhenti; jangan mulai P04 dari instruksi review ini.

Perlakukan instalasi aktif, config, plugin, service, data pribadi dan credential sebagai di luar workspace. Jangan buka secret, ubah core, instal dependency, restart, atau gunakan data produksi. Jangan melewati prompt approval. Worktree, profile dan venv bukan sandbox keamanan. Gunakan fixture sintetis dan mock tanpa egress eksternal; bila isolasi tidak terbukti, jangan jalankan tes berisiko.

Untuk tiap kriteria catat PASS/FAIL/PARTIAL/BLOCKED/NOT RUN, sumber dan batas bukti: default source bukan konfigurasi efektif; inspeksi bukan mock; mock bukan integrasi nyata. Developer tidak menyetujui hasil sendiri. Simpan output ringkas dan tersanitasi, jangan transcript atau credential. Saat checkpoint/handoff: catat paket, perubahan, bukti, percobaan gagal, keputusan Owner, risiko, dan langkah berikut pada dokumen project sesuai izin sesi. Jangan mengulang pengujian sensitif atau melakukan publikasi tanpa izin.
