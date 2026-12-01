"""Program-deterministik: jaringan mock hanya loopback (pre-flight assertion).

Semua base_url fixture WAJIB 127.0.0.1. Tidak ada host eksternal.
"""

from __future__ import annotations

import json

from pathlib import Path


FIXTURE = Path(__file__).resolve().parent.parent / "fixtures" / "mock-config.json"


def test_loopback_only():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    providers = data["mock_providers"]
    assert len(providers) >= 1, "harus ada setidaknya satu provider mock"
    blocked = []
    for p in providers:
        url = p["base_url"]
        assert url.startswith("http://127.0.0.1:"), f"provider {p['name']} tidak loopback: {url}"
        assert "localhost" not in url.split("//")[1].split(":")[0], f"provider {p['name']} pakai hostname: {url}"
        blocked.append(p["name"])
    return {"checked": len(providers), "all_loopback": True, "names": blocked}


def test_no_real_credentials():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    for p in data["mock_providers"]:
        env = p.get("api_key_env", "")
        assert env.startswith("MOCK_KEY_"), f"env harus dummy: {env}"
    return True
