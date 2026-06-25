"""Apply seed blocks 1-7 via Supabase MCP execute_sql using Cursor agent bridge file."""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
SOURCES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]
BRIDGE = BASE / "_mcp_bridge_request.json"
RESULTS = BASE / "_mcp_bridge_results.json"


def load_block(n: int) -> dict:
    data = json.loads((BASE / SOURCES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "prepare"
    if cmd == "prepare":
        n = int(sys.argv[2])
        BRIDGE.write_text(json.dumps(load_block(n), ensure_ascii=False), encoding="utf-8")
        print(BRIDGE)
        return
    if cmd == "record":
        n = int(sys.argv[2])
        status = sys.argv[3]
        err = sys.argv[4] if len(sys.argv) > 4 else ""
        results = []
        if RESULTS.exists():
            results = json.loads(RESULTS.read_text(encoding="utf-8"))
        results = [r for r in results if r.get("block") != n]
        results.append({"block": n, "status": status, "error": err[:500] if err else None})
        results.sort(key=lambda r: r["block"])
        RESULTS.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
        print("recorded", n, status)
        return
    raise SystemExit("Usage: prepare <1-7> | record <1-7> success|error [msg]")


if __name__ == "__main__":
    main()
