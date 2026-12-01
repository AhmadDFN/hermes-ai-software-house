"""Native contract assertions menggunakan FIXTURE sintetis, bukan live Hermes config/DB.

R04 fix: tes lama membaca raw config.yaml (mengandung credential) dan membuka live kanban.db.
Sekarang menggunakan sanitized-config.json dan kanban-schema-fixture.json.
Tidak membuka instalasi Hermes aktif.

Source inspection tetap membaca file source Hermes (read-only, hanya docstring/signature).
"""

from __future__ import annotations

import json
from pathlib import Path

HERMES_AGENT = Path(r"C:\Users\ASUS\AppData\Local\hermes\hermes-agent")
FIXTURES = Path(__file__).resolve().parent.parent / "fixtures"


def _read_source(name: str) -> str:
    """Baca source file Hermes (read-only, untuk inspeksi docstring/signature)."""
    return (HERMES_AGENT / name).read_text(encoding="utf-8", errors="replace")


def test_proxy_forwarder_only_docstring():
    doc = _read_source("hermes_cli/proxy/server.py").splitlines()
    text = "\n".join(doc[:6])
    assert "never mediated, logged, or rewritten" in text
    return {"proxy": "forwarder-only, tidak mediates request/response body"}


def test_pre_api_request_observer_failopen():
    text = _read_source("agent/turn_api_request.py")
    start = text.find("def _fire_pre_api_request_hook")
    segment = text[start:start + 4000]
    assert "_invoke_hook(" in segment
    assert "except Exception:" in segment
    assert "return  # a plugin session fork" in segment
    return {"pre_api_request": "observer-only, fail-open; return value diabaikan, tidak dapat blokir"}


def test_pre_auxiliary_observer_failopen():
    text = _read_source("agent/auxiliary_hooks.py")
    assert "Observer-only (returns ignored) and fail-open" in text
    assert "pre_auxiliary_call" in text
    return {"pre_auxiliary_call": "observer-only, fail-open; auxiliary tidak dapat diblokir via hook"}


def test_middleware_has_execution_wrapper():
    """R02 fix: execution middleware DAPAT short-circuit."""
    text = _read_source("hermes_cli/middleware.py")
    assert "LLM_REQUEST_MIDDLEWARE = \"llm_request\"" in text
    assert "def apply_llm_request_middleware" in text
    assert "def run_llm_execution_middleware" in text
    assert "def run_tool_execution_middleware" in text
    return {"execution_middleware": "ADA; run_llm/run_tool_execution_middleware dapat short-circuit"}


def test_config_no_fallback_sanitized():
    """R04 fix: gunakan sanitized config fixture, bukan raw config.yaml."""
    cfg = json.loads((FIXTURES / "sanitized-config.json").read_text(encoding="utf-8"))
    assert cfg["fallback_providers_active"] == []
    return {"fallback": "tidak ada fallback_providers aktif di sanitized config fixture"}


def test_kanban_schema_from_fixture():
    """R04 fix: gunakan kanban schema fixture, bukan live kanban.db."""
    schema = json.loads((FIXTURES / "kanban-schema-fixture.json").read_text(encoding="utf-8"))
    tasks_cols = set(schema["tables"]["tasks"]["columns"])
    key_cols = set(schema["tables"]["tasks"]["key_columns_for_architecture"])
    for col in ("claim_lock", "claim_expires", "model_override", "provider_override",
                "completion_contract", "idempotency_key"):
        assert col in tasks_cols, f"kolom kanban hilang dari fixture: {col}"
    assert key_cols.issubset(tasks_cols)
    return {"kanban_schema": "claim/lease, per-task model override, completion_contract, idempotency_key tersedia di fixture"}


def test_native_backup_command_exists():
    """R08 fix: koreksi klaim bahwa Hermes tidak memiliki command backup."""
    text = _read_source("hermes_cli/subcommands/backup.py")
    assert "add_parser" in text
    assert "backup" in text
    return {"native_backup": "ADA parser dan command backup di hermes_cli/subcommands/backup.py; scope dapat mencakup credential"}
