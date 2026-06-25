"""Apply all 7 seed blocks via Supabase MCP execute_sql (stdout JSON per block)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
FILES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]


def load_block(n: int) -> dict[str, str]:
    data = json.loads(BASE.joinpath(FILES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python _get_mcp_args.py <1-7|all>")
    arg = sys.argv[1]
    if arg == "all":
        blocks = range(1, 8)
    else:
        blocks = [int(arg)]
    for n in blocks:
        payload = load_block(n)
        out = BASE / f"_mcp_invoke_{n}.json"
        out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        print(f"{n}\t{FILES[n-1]}\t{len(payload['query'])}\t{out}")


if __name__ == "__main__":
    main()
