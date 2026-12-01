"""Runner P03 mock contract tests (R03 fix). Stdlib-only, loopback-only, tanpa provider asli.

Perbaikan R03:
- Gunakan unittest.TestResult aktual untuk menentukan PASS/FAIL/ERROR/SKIP.
- Evaluasi hasil SETELAH teardown.
- Catat semua kasus termasuk yang gagal; jangan hilangkan dari denominator.
- Exit nonzero jika ada kegagalan.
- Negative control yang sengaja gagal untuk membuktikan runner mendeteksi kegagalan.
- Negative control disimpan sebagai evidence terpisah, bukan kegagalan implementasi normal.
"""

from __future__ import annotations

import json
import sys
import unittest
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from mock_provider import run as run_mock  # noqa: E402
from budget_ledger import run_concurrent, BudgetLedger  # noqa: E402
from policy_block import run_policy_test  # noqa: E402

RESULTS = {"started": True, "tests": [], "negative_control": None}


class TestNetworkPolicy(unittest.TestCase):
    def test_loopback_only(self):
        import test_network_policy as tnp
        info = tnp.test_loopback_only()
        self.assertTrue(info["all_loopback"])
        RESULTS["tests"].append({"name": "network_loopback_only", "status": "PASS", "detail": info})

    def test_no_real_credentials(self):
        import test_network_policy as tnp
        self.assertTrue(tnp.test_no_real_credentials())
        RESULTS["tests"].append({"name": "no_real_credentials", "status": "PASS"})


class TestMockProvider(unittest.TestCase):
    def test_mock_endpoint_serves(self):
        server, port = run_mock(port=0)
        try:
            payload = json.dumps({"model": "mock-cheap/main", "messages": [{"role": "user", "content": "hi"}]}).encode()
            req = urllib.request.Request(
                f"http://127.0.0.1:{port}/v1/chat/completions", data=payload,
                headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=5) as resp:
                body = json.loads(resp.read())
            self.assertEqual(body["model"], "mock-cheap/main")
            self.assertIn("usage", body)
            RESULTS["tests"].append({"name": "mock_endpoint_serves", "status": "PASS",
                                     "detail": {"model": body["model"], "usage": body["usage"]}})
        finally:
            server.shutdown()
            server.server_close()


class TestBudgetLedger(unittest.TestCase):
    def test_atomic_reservation_concurrent(self):
        db = HERE / ".tmp-budget.db"
        if db.exists():
            db.unlink()
        try:
            results, ledger = run_concurrent(db, n_workers=8, n_each=50)
            self.assertLessEqual(results["reserved"], 7)
            self.assertEqual(results["errors"], 0)
            self.assertEqual(results["reserved"] + results["blocked"], 400)
            RESULTS["tests"].append({"name": "budget_atomic_reservation_concurrent", "status": "PASS",
                                     "detail": results})
        finally:
            import gc, time
            gc.collect(); time.sleep(0.2)
            if db.exists():
                try:
                    db.unlink()
                except PermissionError:
                    pass

    def test_reservation_blocks_over_cap(self):
        db = HERE / ".tmp-budget2.db"
        if db.exists():
            db.unlink()
        try:
            ledger = BudgetLedger(db)
            ok = [ledger.reserve(f"r{i}", "task", 0.15) for i in range(10)]
            self.assertEqual(sum(ok), 6)
            RESULTS["tests"].append({"name": "budget_cap_enforced", "status": "PASS",
                                     "detail": {"reserved": sum(ok), "blocked": 10 - sum(ok)}})
        finally:
            import gc, time
            gc.collect(); time.sleep(0.2)
            if db.exists():
                try:
                    db.unlink()
                except PermissionError:
                    pass


class TestPolicyBlock(unittest.TestCase):
    def test_policy_blocks_before_send(self):
        outcomes, policy = run_policy_test()
        for model, outcome, expect_allow in outcomes:
            if expect_allow:
                self.assertEqual(outcome, "SENT_OK", f"{model} seharusnya terkirim, dapat {outcome}")
            else:
                self.assertEqual(outcome, "BLOCKED_PRE_SEND", f"{model} seharusnya diblokir pre-send, dapat {outcome}")
        self.assertGreater(policy.blocked, 0)
        RESULTS["tests"].append({"name": "policy_blocks_before_send", "status": "PASS",
                                 "detail": {"outcomes": [list(o) for o in outcomes],
                                            "blocked": policy.blocked, "allowed": policy.allowed}})


class TestNativeContract(unittest.TestCase):
    """Source-inspection assertions (OBSERVED) menggunakan FIXTURE sintetis (R04 fix).
    Tidak membuka live Hermes config/DB."""

    def test_all_native_contracts(self):
        import test_native_contract as tnc
        details = {}
        for fn in ("test_proxy_forwarder_only_docstring", "test_pre_api_request_observer_failopen",
                   "test_pre_auxiliary_observer_failopen", "test_middleware_has_execution_wrapper",
                   "test_config_no_fallback_sanitized", "test_kanban_schema_from_fixture",
                   "test_native_backup_command_exists"):
            details[fn] = getattr(tnc, fn)()
        RESULTS["tests"].append({"name": "native_contract_source_inspection", "status": "PASS", "detail": details})


class TestNegativeControl(unittest.TestCase):
    """R03: Negative control yang sengaja gagal untuk membuktikan runner mendeteksi kegagalan.
    Hasil disimpan sebagai evidence terpisah, bukan kegagalan implementasi normal."""

    def test_intentional_failure(self):
        """Tes ini SELALU gagal. Tujuan: membuktikan runner mendeteksi kegagalan dan exit nonzero."""
        self.assertEqual(1, 2, "Negative control: ini sengaja gagal untuk membuktikan runner mendeteksi kegagalan")


if __name__ == "__main__":
    # Jalankan semua test KECUALI negative control
    normal_suite = unittest.TestSuite()
    loader = unittest.defaultTestLoader
    for cls in (TestNetworkPolicy, TestMockProvider, TestBudgetLedger, TestPolicyBlock, TestNativeContract):
        normal_suite.addTests(loader.loadTestsFromTestCase(cls))

    log_file = open(HERE / ".test-stderr.log", "w")
    runner = unittest.TextTestRunner(verbosity=0, stream=log_file)
    normal_result = runner.run(normal_suite)

    # Catat hasil normal dari TestResult aktual
    passed = normal_result.testsRun - len(normal_result.failures) - len(normal_result.errors) - len(normal_result.skipped)
    RESULTS["summary_normal"] = {
        "tests_run": normal_result.testsRun,
        "passed": passed,
        "failures": len(normal_result.failures),
        "errors": len(normal_result.errors),
        "skipped": len(normal_result.skipped),
        "was_successful": normal_result.wasSuccessful(),
    }

    # Jalankan negative control terpisah
    neg_suite = unittest.TestSuite()
    neg_suite.addTests(loader.loadTestsFromTestCase(TestNegativeControl))
    neg_result = runner.run(neg_suite)

    RESULTS["negative_control"] = {
        "tests_run": neg_result.testsRun,
        "failures": len(neg_result.failures),
        "errors": len(neg_result.errors),
        "was_successful": neg_result.wasSuccessful(),
        "expected": "1 failure (intentional), was_successful=False",
        "detected": len(neg_result.failures) == 1 and not neg_result.wasSuccessful(),
    }

    # Tulis hasil
    out = HERE.parent / "docs" / "mock-test-results.json"
    out.write_text(json.dumps(RESULTS, indent=1, default=str), encoding="utf-8")
    log_file.close()

    # Print ringkasan
    print(f"Normal: {RESULTS['summary_normal']}")
    print(f"Negative control: {RESULTS['negative_control']}")

    # Exit nonzero jika normal tests gagal ATAU negative control tidak terdeteksi
    exit_code = 0 if normal_result.wasSuccessful() and RESULTS["negative_control"]["detected"] else 1
    sys.exit(exit_code)
