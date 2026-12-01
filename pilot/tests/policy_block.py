"""Program-deterministik: policy engine pre-request block test.

Endpoint mock di 127.0.0.1. Policy memblokir request yang melebihi budget per request.
"""

from __future__ import annotations

import json
import urllib.request
import urllib.error

from mock_provider import run


class Policy:
    def __init__(self, max_cost_usd: float):
        self.max_cost_usd = max_cost_usd
        self.blocked = 0
        self.allowed = 0

    def check(self, model: str, approx_input_tokens: int, approx_output_tokens: int) -> bool:
        # Estimasi biaya sederhana (mock pricing)
        price = {"mock-cheap": 0.00000005, "mock-mid": 0.0000005, "mock-premium": 0.000003}
        rate = price.get(model, 0.000001)
        est = (approx_input_tokens + approx_output_tokens) * rate
        if est > self.max_cost_usd:
            self.blocked += 1
            return False
        self.allowed += 1
        return True


def run_policy_test():
    server, port = run(port=0)
    try:
        policy = Policy(max_cost_usd=0.001)  # sangat kecil: hampir semua akan diblokir

        cases = [
            ("mock-cheap", 10, 5, True),       # kecil -> diizinkan
            ("mock-mid", 5000, 5000, False),   # 5.5e-3 > 1e-3 -> diblokir
            ("mock-premium", 1000, 1000, False),  # 6e-3 > 1e-3 -> diblokir
        ]
        outcomes = []
        for model, itok, otok, expect_allow in cases:
            allowed = policy.check(model, itok, otok)
            if not allowed:
                # request jangan pernah terkirim
                outcomes.append((model, "BLOCKED_PRE_SEND", expect_allow))
                continue
            payload = json.dumps(
                {"model": model, "messages": [{"role": "user", "content": "x" * itok}]}
            ).encode("utf-8")
            req = urllib.request.Request(
                f"http://127.0.0.1:{port}/v1/chat/completions",
                data=payload,
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=5) as resp:
                    body = json.loads(resp.read())
                outcomes.append((model, "SENT_OK", expect_allow))
            except urllib.error.URLError as exc:
                outcomes.append((model, f"NET_ERROR:{exc}", expect_allow))
        return outcomes, policy
    finally:
        server.shutdown()
        server.server_close()
