"""Apply all remaining chunks via Supabase Management API if SUPABASE_ACCESS_TOKEN is set."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
CHUNKS = BASE / "_chunks_all"
PROJECT = "erwpykvdhqckdmtfjizw"
VERIFY = (
    "SELECT (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas, "
    "(SELECT count(*) FROM modulos) AS modulos, "
    "(SELECT count(*) FROM licoes) AS licoes, "
    "(SELECT count(*) FROM quizzes) AS quizzes, "
    "(SELECT count(*) FROM questoes) AS questoes, "
    "(SELECT count(*) FROM alternativas) AS alternativas;"
)

REMAINING = [
    "b2_c3.sql", "b2_c4.sql", "b2_c5.sql", "b2_c6.sql", "b2_c7.sql", "b2_c8.sql",
    "b3_c1.sql", "b3_c2.sql", "b3_c3.sql", "b3_c4.sql", "b3_c5.sql", "b3_c6.sql",
    "b4_c1.sql", "b4_c2.sql", "b4_c3.sql", "b4_c4.sql", "b4_c5.sql", "b4_c6.sql", "b4_c7.sql",
    "b5_c1.sql", "b5_c2.sql", "b5_c3.sql", "b5_c4.sql", "b5_c5.sql", "b5_c6.sql", "b5_c7.sql",
    "b6_c1.sql", "b6_c2.sql", "b6_c3.sql", "b6_c4.sql", "b6_c5.sql",
    "b7_c1.sql", "b7_c2.sql", "b7_c3.sql", "b7_c4.sql",
]


def token() -> str:
    for key in ("SUPABASE_ACCESS_TOKEN", "SUPABASE_PAT", "SUPABASE_TOKEN"):
        val = os.environ.get(key)
        if val:
            return val.strip()
    return ""


def exec_sql(tok: str, query: str) -> object:
    url = f"https://api.supabase.com/v1/projects/{PROJECT}/database/query"
    req = urllib.request.Request(
        url,
        data=json.dumps({"query": query}).encode("utf-8"),
        headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    tok = token()
    if not tok:
        print("NO_TOKEN", file=sys.stderr)
        return 2
    results = []
    for name in REMAINING:
        sql = (CHUNKS / name).read_text(encoding="utf-8")
        try:
            exec_sql(tok, sql)
            results.append({"chunk": name, "status": "success"})
            print(f"{name}: success")
        except urllib.error.HTTPError as e:
            err = e.read().decode("utf-8", errors="replace")
            results.append({"chunk": name, "status": "error", "error": err[:800]})
            print(f"{name}: error HTTP {e.code}", file=sys.stderr)
            print(err[:800], file=sys.stderr)
            break
    try:
        counts = exec_sql(tok, VERIFY)
        print("VERIFY", json.dumps(counts))
    except Exception as e:  # noqa: BLE001
        print("VERIFY_ERROR", e, file=sys.stderr)
    (BASE / "_chunk_apply_results.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return 0 if results and all(r["status"] == "success" for r in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
