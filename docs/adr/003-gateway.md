# ADR 003 — Gateway Architecture

- **Status:** DRAFT — Owner-approved design direction (D10/C), belum diratifikasi teknis
- **Tanggal:** 2026-12-01 (revisi P03-R1: 2026-12-01)
- **Work package:** P03 + P03-R1 remediation
- **Bukti:** inspeksi source `middleware.py`, `turn_api_request.py`, `turn_api_call.py`, `auxiliary_hooks.py`, `auxiliary_client.py`, `proxy/server.py`, `plugins.py`, `config_defaults.py`; probe reviewer (probe deny=0 send, exception=1); `pilot/tests/run_all.py` (test diperbaiki)

## Konteks

Control Plane harus menetapkan kebijakan per request LLM: budget enforcement, quota, routing, fallback, approval binding. Perlu membandingkan 3 pendekatan.

## Temuan Native (diperbaiki per independent review)

Ada TIGA kategori titik kontrol native, bukan dua:

### 1. Observer hooks (fail-open, return value diabaikan)

| Titik | Lokasi | Dapat blokir? | Catatan |
|---|---|---|---|
| `pre_api_request` | `agent/turn_api_request.py:62-112` | TIDAK | Return diabaikan; `except Exception: pass`; observer-only |
| `post_api_request` | `agent/turn_response_intake.py:66-113` | TIDAK | Setelah response; berguna untuk usage, terlambat untuk authorization |
| `pre_auxiliary_call` / `post_auxiliary_call` | `agent/auxiliary_hooks.py:214-268` | TIDAK | "Observer-only (returns ignored) and fail-open" |

### 2. Request transformation middleware (transform, exception = fail-open)

| Titik | Lokasi | Dapat blokir? | Catatan |
|---|---|---|---|
| `LLM_REQUEST_MIDDLEWARE` (`apply_llm_request_middleware`) | `hermes_cli/middleware.py:88-99`; dipanggil `agent/turn_api_request.py:162-177` | TIDAK langsung | Transform kwargs; `except Exception` -> request dikirim tanpa transform (fail-open) |
| `TOOL_REQUEST_MIDDLEWARE` (`apply_tool_request_middleware`) | `hermes_cli/middleware.py:102-130` | TIDAK langsung | Transform tool args pre-execution |

### 3. Execution middleware (DAPAT short-circuit, exception = fail-open)

| Titik | Lokasi | Dapat blokir? | Catatan |
|---|---|---|---|
| `LLM_EXECUTION_MIDDLEWARE` (`run_llm_execution_middleware`) | `hermes_cli/middleware.py:136-160`; dipanggil `agent/turn_api_call.py:139` | **YA via short-circuit** | Callback dapat return hasil tanpa memanggil `next_call` -> request tidak terkirim |
| `TOOL_EXECUTION_MIDDLEWARE` (`run_tool_execution_middleware`) | `hermes_cli/middleware.py:162-216`; dipanggil `agent/tool_executor.py:837`, `model_tools.py:890` | **YA via short-circuit** | Sama: callback dapat return tanpa dispatch |

### Probe reviewer (P03-R1 verified)

Probe offline dengan modul `middleware.py` asli dan registry/terminal palsu:
- **Tanpa middleware (baseline):** 1 pengiriman (terminal callback dipanggil)
- **Structured DENY (callback return hasil tanpa next_call):** 0 pengiriman — short-circuit terbukti
- **Exception sebelum next_call:** 1 pengiriman — exception dari guard ditangkap chain, terminal tetap dipanggil -> **fail-open**

### Jalur yang TIDAK terkover oleh execution middleware

| Jalur | Lokasi | Tereksekusi via wrapper? |
|---|---|---|
| Main turn (primary LLM) | `conversation_loop.py:1563` -> `perform_api_call` -> `run_llm_execution_middleware` | YA |
| Side question | `side_question_request.py:157-175` -> `perform_api_call` | YA (via main path) |
| Auxiliary sync | `auxiliary_client.py:2614-2654` -> `relay_llm.execute_current` atau callback langsung | **PARTIAL** — route=None: callback langsung, TIDAK melalui wrapper |
| Auxiliary async | `auxiliary_client.py:2657-2687` -> `relay_llm.execute_current_async` atau callback langsung | **PARTIAL** — route=None: callback langsung |
| Auxiliary streaming/non-streaming SDK call | `auxiliary_client.py:6918-6940,7133-7174` (`client.chat.completions.create`) | **TIDAK** — call site SDK sendiri |
| Codex Responses (main turn) | `turn_api_call.py:107` -> `relay_llm.execute` | YA (via main path) |
| Codex App-Server runtime | `conversation_loop.py:1594-1610` -> `_codex_app_server_turn` | **TIDAK** — proses terpisah, turn internal tidak terlihat wrapper |
| Native proxy | `proxy/server.py:1-5` | **TIDAK** — forwarder, bodies never mediated/logged/rewritten |
| `model_cost_guard.py` | — | Warning only, bukan hard cap |
| `fallback_providers` | config | **Tidak dikonfigurasi** (hanya komentar dokumentasi) |

### Kesimpulan (diperbaiki)

Native execution middleware **DAPAT** menghentikan pengiriman melalui short-circuit (DENY -> 0 send). Ini mengoreksi kesimpulan sebelumnya bahwa semua titik native hanya observer/transform.

**Namun:**
1. Exception behavior menyebabkan **fail-open** (exception -> request tetap terkirim).
2. Coverage **TIDAK universal**: auxiliary route=None, SDK call sites, Codex App-Server, dan proxy bypass tidak terkover.
3. Tidak ada built-in "block action" terstruktur; block dilakukan dengan tidak memanggil `next_call`, yang memerlukan kontrak callback yang disiplin.
4. Retry/fallback dapat memulai attempt baru yang tidak melalui wrapper yang sama.

**Oleh karena itu:** native execution middleware berguna sebagai lapisan awal (transform + observability + short-circuit di main turn), tetapi **tidak boleh menjadi satu-satunya security atau budget boundary**. Hard budget enforcement tetap memerlukan deny-by-default di batas transport/credential yang dikelola terpisah.

## Alternatif yang Dibandingkan

| Kriteria | A: Native Middleware + Hooks | B: LiteLLM + Budget Service | C: Minimal Custom Gateway |
|---|---|---|---|
| Budget enforcement sebelum request | PARTIAL (short-circuit di main turn, fail-open pada exception, tidak universal) | YA (pre-call check) | YA (deny-by-default di transport) |
| Atomic reservation | TIDAK | Custom service | Custom SQLite ledger |
| Concurrent safety | N/A | Perlu implementasi | SQLite BEGIN IMMEDIATE |
| Subscription-aware routing | TIDAK | Custom layer | Custom layer |
| Codex OAuth compatibility | Partial (Responses via wrapper; App-Server TIDAK) | Native-ish | Custom adapter |
| Gemini/Anthropic compatibility | Via provider plugins | Via LiteLLM | Via adapter |
| Streaming support | Native | Native | Passthrough |
| Auxiliary request coverage | PARTIAL (side_question YA; aux route=None TIDAK) | Tidak akurasi penuh | Custom wrapper (perlu rancangan) |
| Provider fallback | Native (tidak dikonfigurasi) | Native LiteLLM | Custom chain |
| Cost tracking | Warning only | Built-in | Custom ledger |
| Currency handling | Manual | USD-central | Custom |
| Database requirement | Tidak | Tidak (LiteLLM) | SQLite (sudah ada) |
| Credential protection | Native pools | Eksternal | Custom broker |
| Failure behavior | Fail-open (exception) | Depends konfig | Fail-closed (deny-by-default) |
| Maintenance saat Hermes update | Rendah | Tinggi (dependency eksternal) | Sedang (kontrak stabil) |
| Biaya operasional | 0 | Hosting + lisensi | 0 (stdlib) |
| Instalasi dependency baru | Tidak | Ya (LiteLLM) | Tidak |

## Keputusan

**Pendekatan C (Minimal Custom Control Plane) disetujui sebagai arah desain (D10/C).** Native middleware (A) digunakan sebagai lapisan tambahan yang perlu diverifikasi kontraknya, bukan sebagai enforcement utama.

1. Custom Control Plane (pilot/, stdlib Python): deny-by-default di batas transport/credential, budget reservation + settlement ledger, scope cap (global/project/task/attempt), subscription quota terpisah dari cash budget.
2. Native Hermes digunakan untuk: per-task model/provider override (Kanban), credential pools, native fallback chain (dikonfigurasi setelah A2/A3), compression.
3. Native execution middleware (`run_llm_execution_middleware`) digunakan sebagai lapisan awal untuk short-circuit di main turn — **dengan syarat:** kontrak callback diverifikasi, exception handling ditangani oleh Control Plane (bukan diandalkan ke fail-open native), dan auxiliary/App-Server/proxy paths ditangani oleh batas transport terpisah.
4. LiteLLM (B) tidak diinstal; evaluasi dokumentasi-only. Kompatibilitas SQLite, billing currency, license, deployment, Codex OAuth coverage UNKNOWN. Bukan kandidat untuk pilot.
5. Direct HTTP egress (provider SDK bypass): ditangani oleh egress allowlist / iron-proxy (native) + deny-by-default di Control Plane. Route tanpa verifikasi tetap mati.

## Yang masih harus diverifikasi sebelum ratifikasi teknis

- Kontrak callback execution middleware pada retry/fallback attempt
- Behavior deny terstruktur vs raise (deny tidak boleh memicu retry/fallback baru)
- Coverage auxiliary route=None dan App-Server
- Settlement vs reservasi: actual usage melebihi estimasi, unknown usage, crash recovery
- Fail-closed transport enforcement (deny-by-default)
- Separate subscription quota dan cash budget

## Keputusan yang masih terbuka

- API shape Control Plane (REST CLI vs Python module) — keputusan saat P05/P06.
- Fallback chain konfigurasi — memerlukan approval A2/A3.
