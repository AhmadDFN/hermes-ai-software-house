"""Program-deterministik: budget reservation ledger (prototyping Control Plane).

Menguji atomic reservation + concurrent safety tanpa dependency eksternal.
"""

from __future__ import annotations

import json
import sqlite3
import threading
import time
from pathlib import Path


class BudgetLedger:
    def __init__(self, db_path: Path):
        self.db_path = db_path
        self._lock = threading.Lock()
        self._init()

    def _init(self):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "CREATE TABLE IF NOT EXISTS reservations ("
                "  id TEXT PRIMARY KEY, scope TEXT NOT NULL, amount_usd REAL NOT NULL,"
                "  created_at REAL NOT NULL, status TEXT NOT NULL DEFAULT 'reserved'"
                ")"
            )
            conn.execute(
                "CREATE TABLE IF NOT EXISTS spent ("
                "  id TEXT PRIMARY KEY, scope TEXT NOT NULL, amount_usd REAL NOT NULL,"
                "  created_at REAL NOT NULL"
                ")"
            )
            conn.commit()

    def reserve(self, request_id: str, scope: str, amount_usd: float) -> bool:
        """Reserve amount atomically. False if would exceed scope cap."""
        cap_usd = {"global": 10.0, "project": 5.0, "task": 1.0, "attempt": 0.2}[scope]
        with self._lock:
            with sqlite3.connect(self.db_path, timeout=30) as conn:
                conn.execute("BEGIN IMMEDIATE")
                cur = conn.execute(
                    "SELECT COALESCE(SUM(amount_usd),0) FROM reservations"
                    " WHERE scope=? AND status='reserved'", (scope,)
                )
                reserved = cur.fetchone()[0]
                spent_row = conn.execute(
                    "SELECT COALESCE(SUM(amount_usd),0) FROM spent WHERE scope=?", (scope,)
                )
                spent = spent_row.fetchone()[0]
                if reserved + spent + amount_usd > cap_usd + 1e-9:
                    conn.rollback()
                    return False
                conn.execute(
                    "INSERT INTO reservations VALUES (?,?,?,?,'reserved')",
                    (request_id, scope, amount_usd, time.time()),
                )
                conn.commit()
                return True

    def settle(self, request_id: str, actual_usd: float):
        with self._lock:
            with sqlite3.connect(self.db_path, timeout=30) as conn:
                conn.execute("BEGIN IMMEDIATE")
                row = conn.execute(
                    "SELECT scope, amount_usd FROM reservations WHERE id=? AND status='reserved'",
                    (request_id,),
                ).fetchone()
                if not row:
                    conn.rollback()
                    return
                scope, reserved = row
                conn.execute(
                    "UPDATE reservations SET status='settled' WHERE id=?", (request_id,)
                )
                conn.execute(
                    "INSERT INTO spent VALUES (?,?,?,?)",
                    (request_id, scope, actual_usd, time.time()),
                )
                conn.commit()


def run_concurrent(db_path: Path, n_workers: int = 8, n_each: int = 50):
    ledger = BudgetLedger(db_path)
    results = {"reserved": 0, "blocked": 0, "errors": 0}
    lock = threading.Lock()

    def worker(wid: int):
        for i in range(n_each):
            rid = f"w{wid}-{i}"
            ok = ledger.reserve(rid, "task", 0.15)  # task cap 1.0 -> max ~6-7 succeed
            with lock:
                if ok:
                    results["reserved"] += 1
                else:
                    results["blocked"] += 1

    threads = [threading.Thread(target=worker, args=(w,)) for w in range(n_workers)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return results, ledger
