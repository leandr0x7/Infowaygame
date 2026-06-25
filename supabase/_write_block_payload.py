"""Load block N from source JSON and write UTF-8 payload for MCP execute_sql."""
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


def main() -> None:
    n = int(sys.argv[1])
    data = json.loads((BASE / SOURCES[n - 1]).read_text(encoding="utf-8"))
    payload = {"project_id": data["project_id"], "query": data["query"]}
    out = BASE / f"_block{n}_mcp_payload.json"
    out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    print(f"block{n}: wrote {out.name} ({len(payload['query'])} chars)")


if __name__ == "__main__":
    main()
