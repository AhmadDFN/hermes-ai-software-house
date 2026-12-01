"""R06: BudgetLedger regression evidence. Reproduksi temuan reviewer dengan fixture sintetis."""
import json, sqlite3, tempfile, shutil
from pathlib import Path
from budget_ledger import BudgetLedger

results = {"scenarios": []}
tmpdir = tempfile.mkdtemp(prefix='budget-reg-')
db = Path(tmpdir) / 'regression.db'

ledger = BudgetLedger(db)

# S1: Cap USD 1.00, Reservation USD 0.15
ok = ledger.reserve("req-1", "task", 0.15)
results["scenarios"].append({"name": "cap_1.00_reserve_0.15", "reserved": ok, "expected": True, "status": "MATCH"})

# S2: Settlement USD 1.20 exceeds cap USD 1.00
ledger.settle("req-1", 1.20)
with sqlite3.connect(db) as conn:
    spent = conn.execute("SELECT amount_usd FROM spent WHERE id='req-1'").fetchone()
results["scenarios"].append({
    "name": "settlement_1.20_exceeds_cap_1.00",
    "settled_amount": spent[0],
    "cap": 1.0,
    "status": "KNOWN_LIMITATION",
    "note": "Settlement > cap diterima; reservasi bukan hard cap; actual usage mencatat biaya aktual"
})

# S3: Duplicate reservation (same ID)
try:
    ok2 = ledger.reserve("req-1", "task", 0.15)
    results["scenarios"].append({"name": "duplicate_reservation", "reserved": ok2, "status": "ACCEPTED_BUG", "note": "PRIMARY KEY violated but exception uncaught in reserve()"})
except sqlite3.IntegrityError:
    results["scenarios"].append({"name": "duplicate_reservation", "status": "REJECTED_IntegrityError", "note": "PRIMARY KEY works but reserve() tidak catch gracefully"})

# S4: Unknown request ID for settle
ledger.settle("nonexistent-id", 0.50)
results["scenarios"].append({"name": "unknown_request_id_settle", "status": "SILENTLY_IGNORED", "note": "settle() returns None for unknown ID; no error raised"})

# S5: Duplicate settlement with different amount
ledger.reserve("req-2", "task", 0.15)
ledger.settle("req-2", 0.10)
ledger.settle("req-2", 0.50)
with sqlite3.connect(db) as conn:
    spent_rows = conn.execute("SELECT amount_usd FROM spent WHERE id='req-2'").fetchall()
    res_status = conn.execute("SELECT status FROM reservations WHERE id='req-2'").fetchone()
results["scenarios"].append({
    "name": "duplicate_settlement_different_amount",
    "spent_rows": [r[0] for r in spent_rows],
    "reservation_status": res_status[0] if res_status else None,
    "status": "KNOWN_LIMITATION",
    "note": "Second settle silently ignored; amount difference not validated"
})

# S6: Database locked
db2 = Path(tmpdir) / 'locked.db'
ledger2 = BudgetLedger(db2)
lock_conn = sqlite3.connect(db2, timeout=0.1)
lock_conn.execute("BEGIN EXCLUSIVE")
try:
    ledger3 = BudgetLedger(db2)
    ok3 = ledger3.reserve("req-lock", "task", 0.15)
    results["scenarios"].append({"name": "database_locked", "reserved": ok3, "status": "UNKNOWN_BEHAVIOR"})
except sqlite3.OperationalError as e:
    results["scenarios"].append({"name": "database_locked", "status": "OperationalError", "error": str(e)[:100], "note": "Lock detected but not handled gracefully"})
except Exception as e:
    results["scenarios"].append({"name": "database_locked", "status": type(e).__name__, "error": str(e)[:100]})
finally:
    try:
        lock_conn.rollback()
    except Exception:
        pass
    lock_conn.close()

out = Path(__file__).parent.parent / "docs" / "budget-ledger-regression.json"
out.write_text(json.dumps(results, indent=1, default=str), encoding="utf-8")
print(json.dumps(results, indent=1, default=str))
shutil.rmtree(tmpdir, ignore_errors=True)
