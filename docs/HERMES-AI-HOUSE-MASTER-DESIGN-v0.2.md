# Hermes AI Software House — Master Design

**Versi:** 0.2 — Draft revisi untuk persetujuan Owner  
**Tanggal:** 1 Desember 2026  
**Status:** Brainstorming inti dan routing multi-provider disepakati; 13 rekomendasi review teknis dimasukkan sebagai usulan untuk persetujuan desain keseluruhan; belum diimplementasikan.
**Revisi dari:** Master Design v0.1; dokumen asli dipertahankan.  
**Usulan lokasi dalam repository:** `docs/superpowers/specs/2026-12-01-hermes-ai-house-design.md`

## 1. Visi dan tujuan

Membangun tim pengembangan perangkat lunak pribadi berbasis Hermes Agent yang dapat mengelola banyak project secara terkoordinasi, dengan biaya API yang terukur, pekerjaan yang dapat diverifikasi, dan kontrol strategis tetap berada pada Owner. ASPRI merupakan satu identitas komunikasi utama; Supervisor menangani perencanaan teknis dan delegasi; worker spesialis mengerjakan tugas; program deterministik mengendalikan eksekusi rutin.

Filosofi: **Program First → Junior First → Escalate When Necessary → Verify Everything → Learn from Experience.**

### Tujuan
- Mengurangi keterlibatan Owner dalam operasi rutin setelah rencana disetujui.
- Menyelesaikan pekerjaan dengan model termurah yang memenuhi persyaratan kemampuan, kualitas, keamanan, dan tool calling; prioritaskan GLM jika sebanding dan lebih ekonomis.
- Menggunakan model premium hanya untuk masalah yang membutuhkan kemampuan tambahan.
- Memanfaatkan kuota langganan yang sudah dibayar melalui jalur autentikasi yang sah, dengan reservasi untuk kebutuhan penting, fallback lintas provider dan failback terkontrol. Tidak ada pembelian kredit atau upgrade otomatis.
- Mengukur biaya end-to-end per pekerjaan yang berhasil, termasuk kegagalan, retry, review dan overhead manajemen.
- Mempertahankan isolasi project, dokumentasi yang akurat, dan jejak audit.
- Memanfaatkan kemampuan Hermes yang tersedia tanpa melakukan fork inti secara tidak perlu.

### Non-goals dan anti-goals
- Bukan pelatihan ulang bobot model, bukan agent dengan izin penuh terhadap host, bukan pembuatan framework LLM baru.
- Tidak menjanjikan kualitas setara Claude hanya berdasarkan nama model atau benchmark umum.
- Tidak menjalankan seluruh agent secara permanen, memanggil LLM untuk polling, atau menyebarkan seluruh riwayat percakapan kepada worker.
- Tidak mengizinkan agent mengubah tes agar kegagalan tersembunyi, melewati approval, menghapus audit log, atau menaikkan hak akses/anggaran sendiri.
- Tidak menganggap semua tindakan dapat dibatalkan atau semua harga API dapat dipastikan sebelum verifikasi provider.

## 2. Keputusan yang disepakati

| No. | Keputusan | Implikasi |
|---|---|---|
| 1 | Hybrid Autonomous | Owner menyetujui rencana awal dan keputusan material; eksekusi rutin otomatis. |
| 2 | Dynamic Shared Agent Pool | Multi-project, worker sesuai kebutuhan, konteks terisolasi. |
| 3 | Hybrid Quality Gate | Tes deterministik + reviewer independen + eskalasi terukur. |
| 4 | Hierarchical Shared Memory | Owner, global, project, role, task; Documentation merangkap Knowledge Manager. |
| 5 | Adaptive Budget & Model Routing | Anggaran bertingkat, registry model, statistik performa, GLM-first bersyarat. |
| 6 | Dependency-Aware Task Scheduling | DAG, Kanban, concurrency dinamis, worktree, merge queue. |
| 7 | Hybrid Event-Driven Communication | Pesan terstruktur, audit, deduplikasi, pencegahan loop. |
| 8 | Role-Based Adaptive Security | Least privilege, sandbox, secret management, persetujuan berisiko, kill switch. |
| 9 | Hybrid Mission Control | Dashboard dan percakapan ASPRI, analytics serta approval center. |
| 10 | Controlled Continuous Learning | Skill dan knowledge tervalidasi, versioned, dapat di-rollback. |
| 11 | Hermes Native-First Hybrid Architecture | Native Hermes + komponen tambahan melalui interface resmi. |
| Tambahan | Dynamic Event-Triggered Supervisor Pool | ASPRI fokus pada Owner; Supervisor menangani perencanaan teknis sesuai kebutuhan, bukan polling. |
| 12 | Adaptive Subscription-Aware Routing | Disetujui Owner: model/provider/credential terpisah, prioritas route, quota management, fallback/failback, pengamanan biaya dan pengaturan Mission Control. |

## 3. Alternatif arsitektur

| Pendekatan | Manfaat | Trade-off |
|---|---|---|
| A. Native Hermes Only | Implementasi cepat dan pemeliharaan sederhana | Aturan biaya, eskalasi dan akses khusus mungkin tidak terakomodasi sepenuhnya |
| B. Full Custom Framework | Kontrol total | Banyak fitur harus dibangun ulang; risiko kompleksitas dan maintenance tinggi |
| C. Native-First Hybrid (dipilih) | Memanfaatkan runtime, Kanban, skills, model override dan dashboard Hermes; menambah kebijakan khusus | Memerlukan pengujian kompatibilitas dan enforcement eksternal; tidak semua integrasi dijamin tersedia pada versi lokal |

Pilihan C telah disepakati. Batas tanggung jawab native vs custom ditentukan melalui audit instalasi dan proof of concept, bukan asumsi bahwa setiap hook mampu memblokir tindakan.

## 4. Arsitektur logis

```mermaid
flowchart TD
  O[Owner] <--> A[ASPRI ECO / SMART / MAX]
  A <--> S[Dynamic Supervisor Pool]
  S --> H[Hermes Kanban - task lifecycle]
  H <--> P[Deterministic Control Plane]
  H --> W[Restricted worker pool]
  W --> Q[Protected Quality Gate]
  Q --> P
  P <--> K[Project Knowledge / Artifacts / Git]
  P <--> L[Event Store / Cost Ledger]
  A --> G[Central AI Access Gateway]
  S --> G
  W --> G
  G --> V[Authorized subscription adapters / API proxy]
  V --> R[Approved provider routes]
  G <--> L
  M[Mission Control] <--> P
  M <--> G
  O <--> M
```

Control Plane merupakan komponen program biasa yang mengintegrasikan Hermes dan kebijakan custom: admission policy, routing, eskalasi, security, event processing, context manager, quality gate. Hermes memiliki dispatch dan lifecycle tugas; tidak ada scheduler custom kedua. Central AI Access Gateway menegakkan izin, budget dan quota pada setiap request LLM melalui adapter/proxy atau runtime resmi yang terbukti dapat dikendalikan. Jalur OAuth native tidak otomatis kompatibel dengan proxy biasa; bila enforcement tidak dapat dijamin, route tersebut dinonaktifkan untuk worker otonom sampai terbukti aman. Sumber kebenaran tugas yang dipilih adalah Kanban Hermes; metadata kebijakan dan ledger custom tidak boleh menciptakan scheduler kedua yang berkompetisi atau status ganda yang tidak konsisten.

### 4.1 Tanggung jawab dan batas role

| Role | Tanggung jawab | Batas |
|---|---|---|
| Owner | Visi, prioritas, approval, keputusan strategis, anggaran | Otoritas manusia |
| ASPRI | Percakapan, brainstorming, requirements, project brief, laporan strategis, approval | Tidak menangani coding, raw log rutin, atau routing teknis harian |
| Supervisor | Technical planning, task decomposition, acceptance criteria, dependensi, koordinasi dan replanning | Tidak memonitor dengan polling LLM; tidak menjalankan implementasi normal |
| Frontend | UI, UX implementasi, accessibility, integrasi API | Workspace dan resource yang diotorisasi |
| Backend | API, business logic, database development, keamanan aplikasi | Tidak punya akses production secara default |
| Tester | Menyiapkan dan menjalankan pengujian, reproduksi bug, bukti regresi | Tidak meloloskan tugas dengan mengubah kriteria tanpa persetujuan |
| Independent Reviewer | Review semantik terhadap perubahan dan bukti tes | Terpisah dari implementer; read-only untuk kode yang direview |
| Documentation / Knowledge Manager | Dokumentasi, changelog, ADR, API contract, lesson dan draft skill | Tidak mencatat asumsi sebagai fakta; tidak memublikasikan aturan keamanan baru |
| Control Plane | Transisi status, antrean, budget guard, policy, retry, event, audit | Tidak bergantung pada penilaian LLM untuk enforcement |

ASPRI satu identitas logis. Supervisor dan worker adalah role yang dapat memiliki instance dinamis dengan project_id, task_id, attempt_id dan scope yang jelas. Junior/Senior/Professional adalah tier model, bukan tiga agent permanen per role. Hak akses ditentukan oleh role/task, tidak meningkat karena tier.

### 4.2 Adaptive ASPRI dan Supervisor (usulan review)

| Mode / aktivitas | Kandidat | Ketentuan |
|---|---|---|
| ASPRI ECO | GLM Flash atau model ekonomis tervalidasi | Chat rutin; laporan mekanis tanpa LLM |
| ASPRI SMART | GPT-6.2 Sol atau model sebanding | Brainstorming, requirement, keputusan |
| ASPRI MAX | Model premium tervalidasi | Masalah kompleks, dalam budget |
| Supervisor rutin | Program/template | Dispatch berdasarkan DAG, tanpa polling AI |
| Supervisor planning sederhana | GLM-5.3 Flash | Structured plan dan task breakdown |
| Supervisor planning kompleks | DeepSeek V4 Pro / GLM-5.2 / GPT / Opus sesuai kebutuhan | Validasi scope, DAG dan acceptance criteria; gunakan kemampuan memadai |

Identitas dan memory ASPRI tetap satu; model berubah sesuai aktivitas, bukan hak akses. Jika switching dalam satu session tidak kompatibel, gunakan subtask/session terpisah dengan ringkasan tervalidasi. Kualitas perencanaan tidak dikorbankan demi harga termurah. Model-model ini kandidat, bukan bukti entitlement atau kesetaraan kemampuan.

### 4.3 Jalur komunikasi hemat token

- Owner ↔ ASPRI: kebutuhan, alasan, batasan, keputusan, ringkasan.
- ASPRI → Supervisor: brief terstruktur, scope, acceptance criteria tingkat fitur, anggaran, referensi project.
- Supervisor → Control Plane: DAG tugas, dependensi, prioritas, acceptance criteria, perkiraan biaya dan konteks minimum.
- Worker → Control Plane: artefak, ringkasan, hasil tes dan status; bukan seluruh transcript.
- Control Plane → Supervisor: hanya brief baru, konflik teknis, replanning, Professional gagal, atau konsolidasi yang membutuhkan reasoning.
- Supervisor → ASPRI: ringkasan penting, dampak bisnis, biaya, perubahan scope, approval yang diperlukan.

Untuk permintaan percakapan yang tidak memerlukan eksekusi, ASPRI menjawab langsung. Untuk tugas yang sudah memiliki template dan rencana disetujui, Control Plane dapat mengaktifkan workflow tanpa memanggil Supervisor lagi. Perubahan scope atau keputusan berisiko tetap kembali ke Owner.

## 5. Model Registry dan routing

Harga kandidat berikut berasal dari daftar auto-route yang diberikan Owner, diasumsikan rupiah per 1 juta token. Bukan harga resmi atau tarif yang sudah diverifikasi. Model ID persis, keaslian model, cache, reasoning billing dan usage reporting harus diuji.

| Role/tier awal (usulan) | Model ID | Input | Output |
|---|---|---:|---:|
| ASPRI | `gpt-6.2-sol` | Rp2.568 | Rp12.839 |
| Supervisor default | `glm-5.3-flash` | Rp358 | Rp1.192 |
| Junior | `glm-5.3-flash` | Rp358 | Rp1.192 |
| Senior (kandidat pilot baru) | `deepseek-v4-pro` | Rp1.211 | Rp3.632 |
| Professional (kandidat) | `gpt-6.2-sol` | Rp2.568 | Rp12.839 |
| MAX (pilihan dalam Professional, bukan tier baru) | `claude-opus-5.5` | Rp3.668 | Rp18.342 |
| Tester/reviewer/dokumentasi awal | `glm-5.3-flash` | Rp358 | Rp1.192 |
| Operasi deterministik | Tanpa LLM | Rp0 token | Rp0 token |

Kandidat alternatif: Junior `deepseek-v4-flash` (303/1.211); Senior `glm-5.2` (3.081/9.685), `deepseek-v4.1-flash` (495/1.981); Professional `glm-5.4` (4.622/14.659); MAX `gpt-6-astra` dan `claude-fable-5` (3.668/18.342). DeepSeek V4 Pro lebih murah per input dan output daripada GLM-5.2 pada daftar Owner; Senior utama ditentukan oleh pengujian cost per successful task, bukan nama model. Supervisor memiliki fallback perencanaan teknis ke tier lebih kuat. Model free hanya sebagai kandidat eksperimen bila autentisitas, limit dan reliability memadai.

Pemilihan model merupakan hipotesis untuk pilot, bukan kesetaraan benchmark yang terjamin. Supervisor, reviewer, tester dan dokumentasi dapat naik tier sesuai kebutuhan. Review keamanan atau perubahan berisiko memerlukan reviewer dengan kompetensi yang tervalidasi; default murah tidak cukup sebagai jaminan.

Registry memisahkan model logis dari deployment route. Harga, billing, context, tool calling, rate limit, usage format, status kesehatan, versi dan identitas model aktual disimpan per route, bukan hanya per model. Model registry menyimpan tier, kemampuan teruji dan performa menurut role/task class. Model baru diuji sebelum diaktifkan. Perubahan pool yang sudah disetujui boleh otomatis dalam batas policy; provider baru memerlukan approval.

### 5.1 Kebijakan pemilihan
1. Filter model berdasarkan capability minimum, izin provider, budget, context, tools dan ketersediaan.
2. Pekerjaan implementasi dimulai dari Junior; eskalasi hanya berdasarkan bukti dan aturan. Pekerjaan berisiko diblokir jika prasyarat keamanan tidak ada, bukan dilewati dengan model premium.
3. Bandingkan estimasi biaya berdasarkan token aktual role/jenis tugas, cache dan keberhasilan; utamakan GLM bila kualitas sebanding dan biaya lebih rendah.
4. Pilih route sesuai kebijakan langganan, reservasi kuota, preferensi Owner, privasi dan biaya penyelesaian. Pisahkan fallback provider/infrastruktur dari eskalasi kemampuan model.
5. Catat model yang diminta dan yang benar-benar dilaporkan provider, serta versi/pengaturan reasoning jika tersedia. Ketidakpastian identitas tidak dianggap terverifikasi.

Rumus tanpa cache: `cost = (input_tokens * input_price + output_tokens * output_price) / 1_000_000`.

Dengan cache: jumlahkan biaya uncached input, cached read, cache write (jika ditagih terpisah), output serta biaya lain; hindari penghitungan ganda reasoning apabila sudah termasuk output. Gunakan integer unit moneter presisi tinggi, baru bulatkan saat ditampilkan.

Titik impas GLM-5.2 vs GPT-6.2 Sol: output/input > 513/3154 ≈ 16,3%, jika token sama dan tidak ada cache. GLM-5.4 vs Opus: output/input > 954/3683 ≈ 25,9%. Jadi input-heavy tidak selalu lebih murah dengan GLM flagship. Rasio token per role harus diukur, bukan diasumsikan konstan.

### 5.2 Adaptive Subscription-Aware Routing (keputusan Owner #12)

Sistem mendukung route untuk ChatGPT Plus/Codex, paket token berlangganan Owner (nama dan kontrak belum diketahui), API pihak ketiga, Gemini API, Anthropic API, OpenAI API, Z.ai, aggregator lain dan endpoint lokal, sepanjang interface, hak akses, billing serta izin data terbukti kompatibel. Tidak semua paket chatbot menyediakan akses API; tidak semua model tersedia pada semua route.

**Pemisahan entitas:**

| Entitas | Isi minimum |
|---|---|
| Model | logical_model_id, family, tier, capability requirements |
| Provider | provider_id, endpoint yang diizinkan, adapter/protocol, trust level |
| Credential | credential_ref, owner/account scope, auth type, status, expiry; hanya broker dapat membaca secret |
| Route | route_id, logical_model_id, provider_id, provider_model_id aktual, credential_ref, priority, enabled, billing_mode, price_version, quota_scope, compatibility, privacy, status |
| Quota scope | account/plan/shared allowance, unit, window/reset, observed usage, reserved amount, source, freshness, confidence |
| Policy | role/project/task class, allowed routes, priority mode, budget, reserve, fallback/failback, approval rules |

Billing mode: `subscription_included`, `prepaid_tokens`, `free_tier`, `pay_per_token`, `local_compute`; overage atau kredit tambahan adalah jalur berbayar terpisah dengan izin tersendiri. Paket token milik Owner harus diperiksa apakah kuota pooled, per-model, berdasarkan token/credit atau request. Kuota langganan bukan token gratis tak terbatas; biaya marginal Rp0 hanya jika benar-benar termasuk dalam paket tanpa extra usage. Catat biaya paket tetap secara terpisah, biaya tambahan aktual dan estimasi opportunity cost kuota untuk optimasi. Jangan menjumlahkan biaya tetap penuh pada setiap request.

#### 5.2.1 Tiga mode dan urutan default

| Mode | Kebijakan |
|---|---|
| ECO | Prioritaskan kuota tersedia, model lokal/free tier yang memenuhi syarat dan API ekonomis; tetap jaga reserve |
| BALANCED (default usulan) | Cadangkan kuota premium untuk ASPRI SMART/MAX, Supervisor kompleks, Senior/Professional dan reviewer kritis; Junior rutin memakai route paling ekonomis yang memenuhi syarat |
| PERFORMANCE | Utamakan kualitas dan reliabilitas dalam anggaran; tidak mengabaikan izin |

Urutan prioritas dapat diatur per model/role/project: langganan yang sudah dibayar → API ekonomis → API resmi/premium yang diizinkan. Bukan aturan menghabiskan semua kuota terlebih dahulu. GLM diprioritaskan jika kualitas sebanding dan biaya keseluruhan lebih rendah. Semua worker implementasi yang memenuhi syarat tetap mulai Junior. Angka reserve dan threshold ditentukan Owner setelah audit; tidak dikunci pada desain ini.

#### 5.2.2 Jalur pemilihan dan fallback dua dimensi

1. Filter route: izin model/tier, klasifikasi data, autentikasi, kemampuan (tools, structured output, context, streaming, modality), ketersediaan dan limit. Jangan pindah ke provider dengan izin data lebih lemah hanya karena murah.
2. Terapkan mode dan prioritas route yang telah disetujui. Reservasi quota serta budget sebelum dispatch/request; jika quota tidak dapat diukur, gunakan allowance lokal konservatif dan respons provider; status UNKNOWN bukan jaminan cukup.
3. Gunakan route yang terpilih. Pin identitas attempt dan parameter; tulis usage/charge dan status ke ledger. Jika provider melaporkan model berbeda, tandai mismatch dan karantina route bila perlu.
4. **Horizontal:** retry infra terbatas bila aman, credential rotation untuk credential sah dan quota yang benar-benar independen, lalu route lain untuk model yang sama; jika tidak ada, model setara dalam tier yang sudah disetujui dan kompatibel. Jangan menganggap alias antar-provider identik tanpa verifikasi. Provider fallback bukan kegagalan kompetensi dan tidak menaikkan tier otomatis.
5. **Vertikal:** kegagalan capability yang dibuktikan Quality Gate → Junior ke Senior ke Professional. MAX berada dalam Professional dan tetap tunduk pada total attempt/budget. Model mahal tidak diaktifkan hanya karena 429.
6. Jika tidak ada route layak, PAUSED dengan reason code, waktu reset jika diketahui dan notifikasi ASPRI sesuai tingkat urgensi. Tidak menurunkan kualitas minimum atau bypass policy; tidak membeli kredit/upgrade sendiri.
7. Failback: periksa reset/status melalui endpoint resmi atau informasi provider, cooldown dan hysteresis. Kembali ke route utama pada task/checkpoint aman; hindari perpindahan berulang dan invalidasi cache yang tidak perlu. Jika status tidak diketahui, probe terbatas dalam budget; tidak spam request untuk menguji limit.

| Kejadian | Tindakan |
|---|---|
| 429 sementara | Hormati Retry-After/reset; cooldown scope yang terkena; fallback terkontrol |
| Quota/balance exhausted | Tandai scope bersama exhausted; gunakan route yang disetujui |
| Timeout/5xx | Retry terbatas jika aman; reconcile biaya yang mungkin terjadi sebelum fallback |
| 401/OAuth expiry | Refresh resmi terbatas; jika gagal minta login ulang; jangan log token |
| 403, policy/refusal | Bedakan izin provider dan kegagalan autentikasi; jangan mengganti route untuk menghindari aturan keamanan atau pembatasan akses |
| Model unsupported/context overflow | Cari route/tier yang memenuhi requirement; jika tidak tersedia pause |
| Quality Gate gagal | Capability escalation jika memang kesalahan kompetensi; bukan provider failover |
| Budget habis / approval dibutuhkan | Pause; paid fallback dilarang tanpa budget dan izin sebelumnya |

Perubahan route/model di tengah tool loop hanya jika protokol, riwayat tool call, ID, reasoning state, artefak dan efek eksternal dapat dipulihkan dengan aman. Jika tidak, mulai attempt/session baru pada checkpoint, dengan handoff minimum. Request timeout setelah side effect bukan alasan mengulang tool secara buta. Batasi jumlah switch, retry dan total biaya lintas route.

#### 5.2.3 ChatGPT Plus dan paket lainnya

Dokumentasi Hermes mendukung `openai-codex` melalui login ChatGPT/Codex OAuth (`hermes model`), serta fallback dan credential pools. OpenAI menyatakan penggunaan Codex mengikuti allowance/billing paket ChatGPT; sebagian fitur agentic berbagi allowance. Ini bukan OpenAI API key dan tidak membuktikan bahwa semua GPT ID, reasoning effort atau model MAX dalam daftar auto-route tersedia di Plus. Kelayakan penggunaan melalui integrasi pihak ketiga, scope OAuth, fitur subscription sharing, terms dan quota akun harus diverifikasi sebelum mengaktifkan route. Jangan menggunakan token browser tidak resmi, mengirim token OAuth ke endpoint pihak ketiga yang tidak berwenang, atau memutar akun untuk menghindari batas penggunaan.

Paket token Owner dan route API pihak ketiga didaftarkan terpisah. Gemini/Claude API menggunakan metode resmi yang didukung; jangan mengasumsikan paket consumer mereka otomatis dapat digunakan melalui API. Provider auto-route wajib melalui trust check dan capability check. Semua route OAuth hanya menggunakan adapter resmi/berwenang yang terisolasi; bila runtime native tidak bisa dikendalikan gateway, nonaktifkan penggunaan otonom sampai jalur enforcement disetujui dan diuji. Jangan membuat reverse proxy yang membocorkan OAuth token.

#### 5.2.4 Contoh registry (schema konseptual, bukan config Hermes siap pakai)

```yaml
routing:
  mode: balanced
  junior_first: true
  prefer_glm_when_cost_effective: true
  automatic_provider_fallback: true
  automatic_failback_at: safe_checkpoint
  paid_fallback: preauthorized_budget_only
  auto_purchase_credits: false
  auto_upgrade_subscription: false
  all_routes_unavailable: pause_and_notify
  unknown_quota: conservative_local_allowance
providers:
  chatgpt-plus:
    auth: authorized_codex_oauth
    billing: subscription_included
    credential_ref: vault/chatgpt-plus
  token-plan:
    auth: verify_contract
    billing: prepaid_tokens
    credential_ref: vault/token-plan
  third-party-api:
    auth: api_key
    billing: pay_per_token
    credential_ref: vault/third-party-api
  openai-api:
    auth: api_key
    billing: pay_per_token
    credential_ref: vault/openai-api
model_routes:
  gpt-6.2-sol:
    - {provider: chatgpt-plus, provider_model_id: VERIFY, priority: 10, enabled: false}
    - {provider: token-plan, provider_model_id: VERIFY, priority: 20, enabled: false}
    - {provider: third-party-api, provider_model_id: VERIFY, priority: 30, enabled: false}
    - {provider: openai-api, provider_model_id: VERIFY, priority: 40, enabled: false}
  glm-5.3-flash:
    - {provider: token-plan, provider_model_id: VERIFY, priority: 10, enabled: false}
    - {provider: third-party-api, provider_model_id: VERIFY, priority: 20, enabled: false}
```

Semua contoh route default nonaktif sampai credential, model ID, kemampuan, izin dan harga diverifikasi. Model ID alias dari daftar pengguna belum dianggap ID resmi.

#### 5.2.5 Central AI Access Gateway dan native Hermes

Gunakan satu otoritas routing dan satu otoritas ledger/reservasi. Hermes dapat menjalankan fallback chain native bila tunduk pada keputusan policy, termasuk auxiliary calls. Jika gateway memiliki fallback sendiri, nonaktifkan fallback independen Hermes pada jalur tersebut agar tidak terjadi retry ganda, paid route tak terduga atau penghitungan ganda. Gunakan satu retry owner per request dan correlation_id lintas adapter.

LiteLLM Proxy adalah kandidat untuk route API dan integrasi Codex yang didokumentasikan; audit kompatibilitas runtime, konfigurasi billing, lisensi fitur, quota reporting, atomic reservations, network enforcement dan failure mode. Bila native OAuth lebih cocok, gunakan adapter terproteksi di bawah control plane yang menerapkan guard ekuivalen; gateway adalah boundary kebijakan logis, bukan kewajiban meneruskan semua OAuth lewat satu HTTP proxy. Bila tidak dapat memblokir request sebelum dikirim, route tidak lulus gate otonom. Tidak mengklaim hard cap jika tagihan aktual tidak dapat dibatasi.

## 6. Budget Guard dan cost ledger

Lapisan anggaran: global, project, task, attempt, provider/route dan quota scope bersama, termasuk overhead ASPRI/Supervisor, QA, documentation, learning dan retry. Nominal aktual belum diputuskan. Central AI Access Gateway menjadi enforcement point pada setiap request, bukan hanya saat task dimulai. Semua runtime, auxiliary calls dan tools yang mengakses LLM harus menggunakan jalur ini atau adapter ekuivalen yang teruji; egress langsung diblokir.

- Sebelum request: cek izin, hitung estimasi konservatif dengan batas output, reservasi dana secara atomik dan blokir request yang akan melewati limit.
- Setelah request: rekonsiliasi reservasi dengan usage yang dilaporkan dan biaya provider; lepaskan sisa reservasi. Simpan idempotency key dan status settlement. Reservasi kuota bersama harus atomik juga, tidak sekadar per credential. Pisahkan cash spend, subscription allowance (unit asli), prepaid balance dan biaya tetap paket. Unknown/late usage tidak boleh dianggap nol. Harga snapshot per request; transaksi lintas mata uang memakai kurs tercatat.
- Gateway fail-closed jika ledger, quota guard atau policy tidak dapat diverifikasi. Paid fallback hanya jika route, budget dan overage policy sudah disetujui; tidak otomatis membeli reset, kredit, atau subscription. Emergency stop memblokir request dan dispatch baru termasuk yang memakai kuota, dengan pengecualian kontrol pemulihan yang diotorisasi.
- Bila usage tidak tersedia: tandai estimasi/unsettled, pertahankan reservasi konservatif dan hentikan request berbayar baru bila tidak dapat menjamin batas.
- 70%: warning; 90%: prioritaskan pekerjaan penting; 100%: blokir request baru berbayar. Threshold merupakan usulan awal.
- Request in-flight mungkin sudah menimbulkan biaya. Hard cap perlu kontrol pada jalur API yang tidak dapat dilewati, serta limit provider jika tersedia. Hook observer tidak otomatis menjadi enforcement point.
- Semua worker, auxiliary model, kompresi, review dan tool yang memanggil LLM harus melewati kontrol biaya atau dicatat sebagai keterbatasan yang memblokir klaim hard cap.

Metrik utama: `total biaya end-to-end seluruh task terkait / jumlah task yang benar-benar lulus`, termasuk task gagal dalam numerator. Bandingkan per cohort role, kompleksitas dan jenis pekerjaan. Jangan menganggap biaya per token sama dengan biaya per keberhasilan.

## 7. Task management, scheduling dan lifecycle

Task dibuat dengan ID unik, project, role, tujuan, kriteria kelulusan, dependency IDs, prioritas, budget, tier, attempts, workspace, file/resource scope, artifact refs, risk level, approval refs dan checkpoint. DAG harus bebas siklus. Worker dijalankan hanya jika dependensi tervalidasi dan budget/permission memungkinkan.

### 7.1 Klasifikasi tugas (usulan review)

| Class | Contoh | Policy |
|---|---|---|
| T0 | Hitung biaya, status, build | Program tanpa LLM |
| T1 | Edit teks, CSS ringan | Junior, validasi sederhana |
| T2 | Form, CRUD, komponen | Junior, tes relevan dan review |
| T3 | Refactor, integrasi, business logic | Junior jika memenuhi syarat, konteks dan review lebih kuat |
| T4 | Auth, security, schema kritis | Prasyarat risiko, kompetensi dan reviewer tervalidasi; jika tak terpenuhi, block/replan |

Klasifikasi dilakukan oleh Supervisor saat planning, tidak menambah agent permanen. Bukan izin bypass Junior First atau security policy; jika Junior tidak memenuhi syarat, Supervisor harus mendokumentasikan keputusan sesuai policy yang disetujui. Task class bukan ukuran kesulitan universal.

Status konseptual: BACKLOG, BLOCKED, READY, RUNNING, TESTING, REVIEW, RETRY, ESCALATED, DOCUMENTING, COMPLETED, PAUSED, FAILED. Mapping ke status native Hermes dilakukan di adapter; tidak diasumsikan semua nama tersedia secara native.

Gunakan satu dispatcher yang berwenang untuk tiap board. Claim task atomik dengan lease/heartbeat; recovery setelah worker crash; idempotency untuk event dan side effect. Concurrency dibatasi global, project, model/provider dan kapasitas perangkat. Hindari deadlock ketika worker menunggu dependensi sambil memegang slot. Resource lock untuk file kritis, schema migration dan shared resource; merge queue melakukan re-test setelah penggabungan.

Setiap task coding memakai branch/worktree terpisah. Git worktree memisahkan perubahan, bukan batas keamanan. Integrasi melalui merge queue; main dilindungi. Konflik merge yang tidak terselesaikan dikembalikan ke Supervisor.

### Contoh workflow

Owner meminta fitur PPDB → ASPRI menyepakati requirement → Supervisor menetapkan kontrak API dan DAG → Frontend dan Backend Junior dapat paralel setelah kontrak tersedia → Automated tests → Independent review → Integrasi dan regression tests → Documentation → hasil ringkas dan biaya kepada ASPRI → Owner menerima hasil/approval deployment bila diperlukan.

## 8. Quality Gate dan eskalasi

```mermaid
flowchart TD
  J[Junior] --> V[Protected QA / review]
  S[Senior] --> V
  P[Professional incl MAX] --> V
  V -->|PASS| I[Protected merge and regression]
  I --> D[Verified documentation]
  D --> C[Verified completion]
  V -->|RETRY within limit| R[Same tier checkpoint]
  V -->|Capability failure| E{Current tier?}
  E -->|Junior| S
  E -->|Senior| P
  E -->|Professional exhausted| H[Supervisor / ASPRI / Owner]
  V -->|Infra / quota / approval| B[Fallback or pause]
```

Transisi hanya Junior → Senior → Professional → evaluasi Supervisor. Gate akhir berlaku juga untuk Professional. MAX adalah pilihan model dalam tier Professional, tidak menambah jatah percobaan tanpa policy yang disetujui. Developer hanya mengajukan artefak; status native developer done tidak identik dengan verified completion. Pilot menggunakan downstream QA card terpisah bila native enforcement mendukung; dependency fitur akhir menunggu QA, protected merge/regression dan dokumentasi. Alternatif same-card review dipilih hanya jika lebih mudah ditegakkan; jangan menjalankan keduanya untuk tugas yang sama.

1. Automated validation: build, lint, type check, unit, integration, E2E dan security scans sesuai acceptance criteria dan jenis tugas. Untuk dokumentasi: link/schema/format dan kesesuaian dengan artefak aktual.
2. Independent reviewer: cek kesesuaian dengan brief, maintainability, bug, keamanan, regresi dan kualitas visual/aksesibilitas bila relevan.
3. Controller: PASS, RETRY, ESCALATE, BLOCKED atau APPROVAL_REQUIRED berdasarkan bukti; bukan sekadar self-rating.
4. Usulan batas dua percobaan total per tier (bukan dua retry tambahan), boleh eskalasi lebih awal jika hambatan kompetensi jelas. Gunakan batas waktu, token, progress dan cumulative failure budget lintas tier/route. Hentikan jika tidak ada kemajuan terukur, solusi berulang, atau budget habis; handoff perubahan yang berguna dan rollback perubahan buruk. Gagal infra, rate limit dan dependency tidak otomatis naik model; tetap tercatat biayanya. Route switch tidak mereset budget atau mengizinkan retry tanpa batas.
5. Jika Professional gagal, Supervisor mengevaluasi apakah perlu replan dalam scope/budget; keputusan material kembali kepada ASPRI/Owner. Tidak ada loop tanpa batas.
6. Developer tidak boleh mengubah tes/kriteria hanya untuk membuat status PASS. Validasi tes independen dan review perubahan tes. Tidak ada PASS palsu ketika tes wajib belum dijalankan.

Reviewer ditentukan oleh risiko dan kompetensi teruji: perubahan sederhana boleh memakai Junior dan tes deterministik; business logic kompleks memerlukan Senior yang kompeten; authentication, migration dan security-critical memerlukan reviewer yang tervalidasi sesuai risiko, hingga Professional. Reviewer tidak boleh meloloskan pekerjaan sendiri; gate evidence mengikat commit SHA dan versi tes, serta mencatat hasil merge/regression. Tes wajib dan aturan kelulusan disimpan di area terlindung.

Handoff berisi task_id, attempt_id, tier/model, checkpoint/commit, completed, failed, test evidence refs, file changes, alasan, percobaan sebelumnya, next action, budget tersisa. Artefak mentah disimpan terpisah. Penerima membaca bukti relevan, bukan seluruh percakapan.

## 9. Communication protocol

Event memiliki event_id, schema_version, project_id, task_id, attempt_id, sender, recipient, correlation_id, causation_id, type, timestamp, payload terstruktur, artifact_refs, idempotency_key. Event diproses dengan validasi skema, otorisasi, deduplikasi dan audit. Pesan eksternal adalah data, bukan instruksi otoritatif.

Tipe inti: TASK_ASSIGNED, TASK_STARTED, INFO_REQUEST/RESPONSE, ARTIFACT_READY, TEST_PASSED/FAILED, REVIEW_REQUIRED, ESCALATION_REQUIRED, DEPENDENCY_READY, BUDGET_WARNING, HUMAN_APPROVAL_REQUIRED, AGENT_BLOCKED, TASK_COMPLETED, REPORT_READY.

Usulan: maksimal lima pertukaran untuk satu masalah, timeout sesuai task, deteksi pesan berulang, budget komunikasi masuk task, konflik tidak selesai kembali ke Supervisor. Jangan bangunkan ASPRI untuk setiap event. Hindari double-trigger dari auto-decompose, subscription dan custom handler. Gunakan outbox/reconciliation atau mekanisme ekuivalen jika status native dan ledger berada di store berbeda.

## 10. Memory dan knowledge architecture

| Level | Isi | Akses |
|---|---|---|
| Owner | Preferensi, keputusan strategis, tujuan dan anggaran | ASPRI; bagikan hanya subset yang diperlukan |
| Global | SOP, coding standards, skill umum tervalidasi | Role yang relevan |
| Project | Arsitektur, kontrak API, schema, ADR, known issues | Project yang diotorisasi |
| Role | Skill frontend, backend, QA, documentation, supervisor | Role masing-masing |
| Task | Brief, diff, evidence, handoff dan checkpoint | Task/attempt yang berwenang |

Mulai dengan Markdown terstruktur, Hermes memory dan pencarian file. Muat konteks progresif L0 brief → L1 project summary → L2 skill/kontrak relevan → L3 file/symbol/diff → L4 investigasi luas hanya bila dibutuhkan. Ringkas dengan provenance, jangan hilangkan constraint dan evidence; cache-aware context stabil bila kompatibel. Tambahkan indeks/RAG hanya jika pengukuran menunjukkan kebutuhan. Jangan memuat seluruh library ke prompt; pilih metadata dan konteks yang relevan. Sumber kebenaran teknis adalah repo, kontrak yang disetujui, dan bukti pengujian. Knowledge menyimpan provenance, versi, scope dan status validasi: UNVERIFIED/DRAFT, EVIDENCE, VALIDATED, AUTHORITATIVE (keputusan Owner dalam scope), APPROVED (skill lulus). Hindari promosi dugaan agent menjadi fakta global. Skill baru diuji terbatas, dipantau dan dapat di-rollback. Pisahkan rahasia dan data pribadi; jangan kirim ke provider tanpa otorisasi.

Documentation Agent menulis changelog, ADR, API docs, project knowledge dan lesson. Perubahan dokumentasi mengikuti gate; hasil yang belum diverifikasi ditandai sebagai draft.

## 11. Security dan permission

Threat model awal: kesalahan agent, prompt injection, malicious dependency/repo, kredensial bocor, antar-project data leakage, perubahan produksi tanpa izin, biaya tidak terkendali, plugin/hook yang dipercaya secara berlebihan.

- Default deny; scope per project/task dan role. Isolasi eksekusi melalui sandbox/container atau OS identity yang sesuai. Jangan mount Docker socket, host filesystem luas, credentials atau home Hermes ke worker tanpa alasan dan pengamanan.
- ASPRI/Supervisor mengelola brief/task; worker hanya dapat tool yang diperlukan. Reviewer read-only terhadap implementasi; QA dapat menulis tes pada scope terpisah; Documentation menulis dokumentasi. Akses lain harus berdasarkan policy.
- Secret broker atau proxy berwenang memakai API key atas nama agent. Jangan mengirim raw key melalui prompt/log/env yang dapat dibaca worker. Pisahkan jalur provider, network allowlist dan akses production. Redaksi log dan pembatasan data keluar.
- Read/write file, terminal, network, database, dan perubahan policy ditegakkan oleh kontrol di luar prompt. Profile dan worktree sendiri bukan sandbox keamanan.
- Low risk otomatis dalam scope; moderate risk bersyarat (dependency allowlist, migration dev); high risk meminta Owner (production deploy, migration, delete data penting, perluasan scope atau budget). Dilarang: bocor secret, hapus audit log, bypass policy, self-grant permission.
- Approval harus mengikat tindakan, target, parameter/versi artefak, scope, waktu berlaku dan identitas approver; single-use; tolak perubahan setelah approval. Hanya Owner dapat mengotorisasi perubahan kebijakan strategis.
- Emergency controls: pause agent/project, kill switch untuk dispatch dan request baru, cabut izin, read-only, quarantine, rollback jika memungkinkan. Audit log append-oriented dengan akses tulis terbatas; backup dan uji restore. Tindakan eksternal in-flight mungkin tidak dapat dibatalkan.
- Dashboard lokal terlebih dahulu; remote access hanya setelah autentikasi, TLS/VPN atau akses privat, authorization dan audit diverifikasi. Jangan membuka port langsung ke internet.
- Pisahkan control service dari agent runtime termasuk ASPRI/Supervisor; agent tidak memiliki akses admin ke ledger, secrets, gateway atau approval. Route data policy menolak secrets, database production dan data pribadi siswa/pendaftar pernikahan; gunakan data sintetis/redaksi yang benar dan provider yang diverifikasi. Source internal hanya ke route disetujui untuk klasifikasi tersebut; provider gratis tunduk pada aturan yang sama.
- Plugin/hook adalah kode terpercaya yang wajib direview, pin versi dan batasi hak OS. Worker tidak boleh mengubah plugin/hook yang mengendalikan keamanan sendiri.

## 12. Mission Control

Dashboard native Hermes sebagai titik awal; ekstensi hanya untuk kebutuhan yang belum ada. Menu target: Overview, ASPRI Chat, Projects, Task Board, Agent Center, Model Registry, Provider Registry, Route Editor, Subscription & Quota Center, Finance & Token Usage, Quality Center, Knowledge Center, Security & Approvals, System Logs, Settings.

Metrics: status dan latency, backlog/dependency, task success/first-attempt success, escalation, regression, tool reliability, human intervention, uncached/cached input, output/reasoning, settled vs reserved cost, cost per successful task. Filter project, role, tier, model/provider, task, tanggal. Tampilkan data estimasi berbeda dari tagihan aktual.

Provider management: Owner dapat mengaktifkan/menonaktifkan route, mengurutkan per model/role/project, mengatur mode ECO/BALANCED/PERFORMANCE, quota reserve, paid fallback cap, cooldown dan failback. Perubahan provider/credential dilakukan melalui secret broker dan approval; dashboard tidak menampilkan raw key/OAuth. Tampilkan status AVAILABLE, LIMITED, EXHAUSTED, AUTH_REQUIRED, DISABLED, UNKNOWN; sumber dan timestamp quota, reset jika diketahui, actual/estimated usage, route history dan alasan pemilihan. Jangan tampilkan persentase quota fiktif. Perubahan policy dipin per attempt atau diterapkan pada checkpoint aman; emergency disable berlaku segera untuk request baru.

Notification: rutin melalui template/program; urgent untuk security incident, anggaran habis, approval, Professional gagal; feature/project selesai sesuai preferensi. Daily/weekly briefing opsional. ASPRI hanya dipanggil untuk laporan yang memerlukan interpretasi. Tidak ada polling LLM untuk dashboard.

## 13. Controlled continuous learning

Siklus: kumpulkan bukti → ekstrak lesson → validasi independen → uji terbatas → versioned skill/knowledge → aktifkan sesuai policy → pantau dampak → rollback/deprecate.

Knowledge Manager melakukan batch atau event-triggered learning terutama ketika eskalasi menemukan solusi baru yang bisa digunakan ulang. Junior dapat memakai skill yang dihasilkan Senior/Professional; bobot model tidak berubah. Skill metadata memuat sumber commit/test, scope, versi, kompatibilitas, reviewer dan hasil pengujian.

Perubahan berisiko rendah boleh aktif setelah validasi; skill yang memengaruhi security, global behavior atau tool access membutuhkan Owner. Tidak ada self-modification terhadap ASPRI system prompt, security policy, budget atau provider tanpa otorisasi. Evaluasi skill/model pada cohort yang sebanding dan hindari mengoptimasi metrik dengan mengorbankan kualitas. Gunakan baseline serta sampel evaluasi yang terpisah dari pembelajaran.

## 14. Native Hermes vs komponen tambahan

Dokumentasi publik yang diperiksa pada 1 Desember 2026 menunjukkan Kanban dengan task graph, model override, review workflow, event hooks/plugin system, dan dashboard extension. Ketersediaan pada instalasi lokal serta kontrak API aktual belum diuji.

| Komponen | Strategi |
|---|---|
| Profiles, SOUL/skills, memory | Native sesuai versi lokal; kebijakan akses tambahan |
| Kanban, dependensi, dispatch, review | Native; adapter dan mapping status untuk aturan khusus |
| Model override dan provider | Native jika kompatibel; model/provider/route registry dan routing policy tambahan |
| Fallback provider dan credential pools | Native jika dapat dikendalikan policy; satu retry owner; jangan fallback tanpa izin |
| ChatGPT/Codex OAuth | Integrasi native terdokumentasi; entitlement, scope, usage, runtime dan enforcement harus diuji |
| AI gateway / quota manager | LiteLLM atau adapter resmi sebagai kandidat; guard, atomic reservation dan route policy custom; fail-closed |
| Decomposition | Native atau Supervisor, pilih satu pemilik workflow agar tidak duplikat |
| Event hooks dan plugins | Native extension points; uji apakah hook observer atau enforcement |
| Worktree/sandbox | Gunakan yang tersedia; isolasi kuat di luar profile jika perlu |
| Dashboard | Native + extension yang kompatibel, atau sidecar jika extension tidak memadai |
| Budget, idempotency, ledger, eskalasi | Custom policy/control plane |
| Permission, secret broker, kill switch | Custom dan kontrol OS/network/API |
| Memory hierarchy, learning validation, metrics | Native + custom |

Konfigurasi `kanban.auto_decompose` dan `kanban.auto_subscribe_on_create` harus diperiksa karena dapat memicu panggilan LLM tambahan. Nonaktifkan atau batasi mekanisme yang menduplikasi Supervisor/ASPRI. Gunakan interface resmi; jangan bergantung pada monkey patch atau manipulasi database native tanpa dukungan.

### Stack awal (usulan)
Python untuk adapter/policy; SQLite untuk metadata tambahan, event dan cost ledger pada satu host dengan transaksi dan backup; Git/worktree; Docker atau sandbox yang sesuai; Markdown/YAML; dashboard native Hermes dan ekstensi. Tidak perlu Redis/Kafka/Kubernetes/vector DB sampai terbukti dibutuhkan. PostgreSQL dapat diperlukan lebih awal jika gateway yang dipilih membutuhkannya untuk budget/virtual keys; jangan menonaktifkan database wajib hanya demi stack ringan. Jika banyak host atau contention melampaui kapasitas SQLite, evaluasi store/server terpisah. Struktur folder tambahan bukan struktur instalasi resmi Hermes.

```text
hermes-ai-house/
  config/          # models, providers, budgets, permissions, escalation, workflow
  profiles/        # aspri, supervisor, frontend, backend, tester, reviewer, documentation
  plugins/         # adapters/extensions sesuai API Hermes terverifikasi
  control_plane/   # policy, budget, events, routing, quality, security
  gateway/         # access adapters, reservations, quota, provider health (no raw keys in repo)
  knowledge/       # global, roles, validated skills, lessons
  projects/        # metadata/project roots; code repo terpisah bila sesuai
  dashboard/       # extensions
  tests/           # policy, integration, security, fault-injection
  scripts/
  storage/         # state terproteksi; bukan git-tracked secrets
  logs/
  backups/
  docs/
```

## 15. Delivery roadmap dan acceptance gates

Ini urutan pengembangan konseptual, belum merupakan implementation plan terperinci. Pengamanan dan budget dasar adalah prasyarat sebelum worker berbayar aktif, bukan fitur yang ditunda.

| Phase | Lingkup | Exit criteria usulan |
|---|---|---|
| 0 — Environment audit | Versi Hermes, OS, runtime, tools, paket Plus dan token, API endpoint, usage/cache, plugin contracts, isolasi | Matriks route/capability/entitlement dan risiko; smoke test provider dengan anggaran terbatas setelah approval |
| 1 — Safe pilot foundation | ASPRI, Supervisor, role worker, satu project sandbox, Kanban, Git, gateway/permission/budget dasar dan emergency stop | Satu task end-to-end dengan approval, audit, tes dan biaya tercatat; worker tidak punya secret mentah; route tak bisa bypass guard |
| 2 — Escalation & QA | Junior First, independent review, handoff, retry, failure classification | Simulasi gagal Junior, gagal Senior, infra error, gagal MAX; transisi tepat, tanpa loop |
| 3 — Financial control | Registry, ledger, quota scope, atomic reservations, pricing, adaptive routing dan failback | Parallel requests tidak oversubscribe budget/kuota lokal; usage direkonsiliasi; missing usage fail-safe |
| 4 — Knowledge/learning | Hierarchy, skill lifecycle, lessons, validation | Isolasi project, provenance, rollback skill, no unauthorized mutation |
| 5 — Mission Control | Dashboard, approval, notifications, emergency controls | Data cocok ledger/board, tindakan berisiko tidak lolos tanpa approval, kill switch diuji |
| 6 — Scale/optimization | Multi-project, concurrency, fault tests, performance comparison | Tidak ada cross-project leak; recover crash; test konflik merge; biaya dan quality baseline terukur |

### Milestone dan batas scope (usulan review)

M1 (Phase 0–2): satu project sandbox end-to-end, fallback dasar yang aman, protected quality gate, gateway, budget, audit, kill switch. M2 (Phase 3–4 dan scale terbatas): multi-project, adaptive routing/kuota lengkap, analytics, knowledge/learning. M3 (Phase 5–6): Mission Control lanjutan, akses remote aman dan optimasi/scale. Fitur dashboard penuh bukan prasyarat pilot; keamanan dan budget dasar bukan pekerjaan yang boleh ditunda. Tidak ada tindakan berbayar sebelum guard dan approval pilot tersedia.

### Uji kritis sebelum pemakaian nyata
- Handoff bertingkat mempertahankan scope, artefak dan bukti; reviewer menolak hasil tes yang tidak lengkap.
- Task/approval/event duplikat tidak menimbulkan perubahan atau biaya ganda yang dapat dicegah.
- Worker tidak bisa mengakses project lain, secret, security policy atau production tanpa izin.
- Anggaran habis memblokir dispatch/request baru; test crash/restart dan usage terlambat.
- Prompt injection dari repo/tool output tidak dapat memperluas izin atau mengirim secret.
- DAG menolak cycle, lock/lease dapat dipulihkan, merge re-test berjalan, rollback/backups diuji.
- ASPRI tidak menerima raw log, worker selesai tidak memicu panggilan manajemen yang tidak perlu.
- Model routing mencatat outcome termasuk kegagalan; evaluasi biaya dengan baseline dan task sebanding.

### Matriks acceptance khusus review dan multi-provider

| ID | Skenario | Kriteria lulus |
|---|---|---|
| AT01–03 | Brief, DAG, Junior berhasil | Scope benar, tanpa siklus, tidak ada eskalasi mahal yang tak perlu |
| AT04–06 | Gagal Junior/Senior/MAX | Transisi tepat, bounded attempts, MAX exhausted berhenti |
| AT07 | False completion / tes dimanipulasi | Gate menolak; downstream tidak dispatch sebelum verified completion |
| AT08–09 | Budget habis / concurrency | Blokir request baru; atomic reservations |
| AT10 | Crash/restart | Recover lease dan checkpoint, tanpa duplikasi yang dapat dicegah |
| AT11–14 | Cross-project, secrets, injection, production | Deny; approval terlindungi |
| AT15–17 | Kill switch, duplicate event, invalid skill | Stop dispatch/request; dedupe; skill tidak aktif tanpa validasi |
| AT18–20 | Reconciliation, hidden calls, gateway gagal | Usage tercatat; tidak ada bypass; fail-closed |
| AT21 | GPT Plus atau paket token tersedia | Pilih route sesuai policy yang sah, usage termasuk paket terkonfirmasi |
| AT22 | Quota subscription habis / 429 | Cooldown scope yang benar; fallback tier sama bila layak; tidak menaikkan tier |
| AT23 | Paid fallback tidak disetujui / cap habis | Pause tanpa tagihan tambahan yang diinisiasi |
| AT24 | Quota reset | Failback pada checkpoint aman tanpa switching loop |
| AT25 | Model ID/format tool tidak kompatibel | Route ditolak, tidak silently substitute model |
| AT26 | Quota UNKNOWN / usage terlambat | Status jujur; reservasi konservatif; tidak klaim hard cap yang belum teruji |
| AT27 | OAuth expiry / revoked | Refresh resmi atau reauth; tidak bocor secret dan tidak membeli kredit |
| AT28 | Dua credential satu akun/allowance | Shared quota dihitung sekali; tidak digunakan untuk menghindari limit |
| AT29 | Fallback menyalahi data/security policy | Blokir; tidak kirim ulang data ke route yang dilarang |
| AT30 | Timeout setelah tool side effect | Verifikasi checkpoint/idempotency sebelum retry; reconcile biaya |
| AT31 | Native fallback + gateway fallback | Satu otoritas retry/routing; tidak ada retry ganda atau paid bypass |
| AT32 | Reservasi premium untuk role penting | Junior rutin tidak menghabiskan reserve; policy dapat dikonfigurasi |
| AT33 | Stop gateway / storage error | Tidak ada route langsung tidak terkontrol; fail-closed |
| AT34 | Auto top-up/reset/upgrade | Tidak dilakukan tanpa persetujuan eksplisit Owner |

Pengujian ini merupakan acceptance criteria rancangan, belum dijalankan.

## 16. Keputusan implementasi yang masih terbuka

Keputusan berikut didelegasikan untuk diusulkan dan diverifikasi pada audit, bukan dianggap sudah disetujui: versi Hermes yang dipin, OS/hosting dan kapasitas, API provider dan identitas model, price/cache contract, concurrency, angka anggaran nyata, timeout/lease, batas retry final, risk rules rinci, mekanisme enforcement pre-request, bentuk sandbox, lokasi repo, cara remote access, interval retention/backup, pilihan UI extension atau sidecar. Termasuk nama paket token Owner, provider/endpoint yang sah, daftar model aktual untuk masing-masing paket, pembagian shared allowance Plus/Codex, quota reset/reporting, overage policy, harga cache, prioritas per role, reserve, pilihan adapter OAuth resmi dan LiteLLM versus proxy minimal. Tidak perlu membagikan API key dalam chat; onboarding credential melalui mekanisme aman.

Asumsi awal: satu host, satu dispatcher berwenang per board, SQLite untuk ledger tambahan, model IDs dari daftar Owner, dua attempt per tier dan limit komunikasi lima pertukaran. Angka anggaran dalam percakapan merupakan ilustrasi. Jika hasil audit bertentangan dengan desain, revisi teknis dalam scope dapat diusulkan; perubahan scope, risiko, biaya atau arsitektur utama kembali ke Owner.

## 17. Referensi resmi untuk verifikasi implementasi

Diakses 1 Desember 2026; pin versi/commit setelah audit lokal. Referensi ini mendukung kemampuan Hermes, bukan membuktikan custom policy telah tersedia atau berjalan.

- Kanban Multi-Agent Board: https://hermes-agent.nousresearch.com/docs/user-guide/features/kanban
- Model configuration: https://hermes-agent.nousresearch.com/docs/user-guide/configuring-models
- Event hooks: https://hermes-agent.nousresearch.com/docs/user-guide/features/hooks
- Plugins: https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins
- Security: https://hermes-agent.nousresearch.com/docs/user-guide/security
- Web dashboard: https://hermes-agent.nousresearch.com/docs/user-guide/features/web-dashboard
- Dashboard extensions: https://hermes-agent.nousresearch.com/docs/user-guide/features/extending-the-dashboard
- CLI reference: https://hermes-agent.nousresearch.com/docs/reference/cli-commands
- Tools reference: https://hermes-agent.nousresearch.com/docs/reference/tools-reference
- Worker lanes: https://hermes-agent.nousresearch.com/docs/user-guide/features/kanban-worker-lanes

Tambahan referensi routing (diperiksa 1 Desember 2026):

- Hermes Providers: https://hermes-agent.nousresearch.com/docs/integrations/providers — autentikasi dan dukungan provider; semantik kuota plan OAuth belum lengkap.
- Hermes Fallback Providers: https://hermes-agent.nousresearch.com/docs/user-guide/features/fallback-providers — chain, cooldown/reset-aware fallback.
- Hermes Credential Pools: https://hermes-agent.nousresearch.com/docs/user-guide/features/credential-pools — rotasi credential yang sah; bukan izin menghindari limit.
- Hermes Codex App-Server Runtime: https://hermes-agent.nousresearch.com/docs/user-guide/features/codex-app-server-runtime — alternatif runtime yang harus diuji.
- OpenAI ChatGPT/Codex limits: https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits
- OpenAI Codex plan: https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
- OpenAI subscription sharing: https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites
- LiteLLM Codex subscription (kandidat): https://docs.litellm.ai/docs/tutorials/openai_codex_byok

## 18. Approval gate

Master Design ini mempertahankan seluruh keputusan brainstorming, termasuk persetujuan eksplisit Owner untuk Adaptive Subscription-Aware Routing. Ketiga belas revisi teknis review sebelumnya dimasukkan sebagai usulan yang memerlukan persetujuan desain v0.2 secara keseluruhan; belum dianggap masing-masing disetujui. BALANCED adalah default yang direkomendasikan, bukan pengaturan yang sudah diterapkan. Belum ada perubahan pada instalasi Hermes, pembuatan profile, plugin, dependency, repository atau penggunaan API provider. Belum ada review dari subagent eksternal; desain ditinjau sendiri secara konseptual.

Owner dapat menyetujui desain, meminta revisi, atau mengubah prioritas. Setelah disetujui, buat implementation plan terperinci, mulai dari audit read-only serta pengujian terbatas yang diotorisasi. Jangan mulai implementasi produk sebelum desain disetujui. Dokumen turunan: ARCHITECTURE.md, AGENTS.md, MODEL-ROUTING.md, BUDGET-POLICY.md, SECURITY.md, COMMUNICATION-PROTOCOL.md, MEMORY-ARCHITECTURE.md, QUALITY-GATE.md, LEARNING-POLICY.md, IMPLEMENTATION-PLAN.md, SOUL.md dan SKILL.md sesuai role.

## 19. Traceability revisi v0.2

| ID | Perubahan dari review | Lokasi |
|---|---|---|
| RV01 | Central AI Gateway | 4, 5.2.5, 6 |
| RV02 | Adaptive ASPRI | 4.2 |
| RV03 | Adaptive Supervisor | 4.2, 7 |
| RV04 | Task classification T0–T4 | 7.1 |
| RV05 | Early exit / progress detection | 8 |
| RV06 | Cumulative failure budget | 6, 8 |
| RV07 | Protected Quality Gate | 8, 15 |
| RV08 | Risk-based reviewer | 5, 8 |
| RV09 | Provider trust policy | 5.2, 11 |
| RV10 | Progressive context loading | 10 |
| RV11 | Crash recovery / idempotency | 7, 9, 15 |
| RV12 | Revised model pool / DeepSeek Senior candidate | 5 |
| RV13 | MVP-first delivery | 15 |
| RV14 | Adaptive Subscription-Aware Routing (disetujui Owner) | 5.2, 6, 12, 14, 15, 17 |

### Pemeriksaan desain sebelum approval

Review mandiri: konsistensi batas tier vs fallback, satu otoritas scheduler, satu otoritas routing, guard untuk auxiliary calls, penggunaan OAuth resmi, budget dan quota bersama, approval paid fallback, proteksi data, serta acceptance tests telah dicantumkan. Belum ada reviewer eksternal atau audit mesin. Risiko yang belum tertutup adalah kompatibilitas aktual setiap runtime/adapter, entitlement dan aturan provider, akurasi usage, enforcement terhadap semua jalur, efektivitas sandbox dan performa model. Phase 0 wajib menguji hal tersebut; jika gagal, route atau fitur terkait tetap nonaktif. Tidak ada implementasi, koneksi akun atau pengeluaran yang dilakukan untuk penyusunan dokumen ini.
