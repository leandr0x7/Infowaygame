"""Apply seed blocks 1-7 to Supabase via Management API (requires SUPABASE_ACCESS_TOKEN)."""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
PROJECT = "erwpykvdhqckdmtfjizw"
SOURCES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]
VERIFY = (
    "SELECT (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas, "
    "(SELECT count(*) FROM modulos) AS modulos, "
    "(SELECT count(*) FROM licoes) AS licoes, "
    "(SELECT count(*) FROM quizzes) AS quizzes, "
    "(SELECT count(*) FROM questoes) AS questoes, "
    "(SELECT count(*) FROM alternativas) AS alternativas;"
)


def token() -> str:
    import os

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
    results: list[dict] = []
    for i, src in enumerate(SOURCES, 1):
        payload = json.loads((BASE / src).read_text(encoding="utf-8"))
        name = src.replace("_mcp_call_", "").replace(".json", "")
        try:
            exec_sql(tok, payload["query"])
            results.append({"block": i, "name": name, "status": "success"})
            print(f"block{i} ({name}): success")
        except urllib.error.HTTPError as e:
            err = e.read().decode("utf-8", errors="replace")
            results.append({"block": i, "name": name, "status": "error", "error": err[:800]})
            print(f"block{i} ({name}): error HTTP {e.code}", file=sys.stderr)
            print(err[:800], file=sys.stderr)
            break
        except Exception as e:  # noqa: BLE001
            results.append({"block": i, "name": name, "status": "error", "error": str(e)[:800]})
            print(f"block{i} ({name}): error {e}", file=sys.stderr)
            break
    try:
        counts = exec_sql(tok, VERIFY)
        print("VERIFY", json.dumps(counts))
    except Exception as e:  # noqa: BLE001
        print("VERIFY_ERROR", e, file=sys.stderr)
    (BASE / "_apply_results.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0 if results and all(r["status"] == "success" for r in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
