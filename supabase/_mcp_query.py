"""Load chunk SQL and write MCP-ready JSON for agent apply loop."""
from __future__ import annotations

import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
PAYLOADS = BASE / "_mcp_payloads"
PROJECT = "erwpykvdhqckdmtfjizw"


def load_query(name: str) -> str:
    key = name.replace(".sql", "")
    data = json.loads((PAYLOADS / f"{key}.json").read_text(encoding="utf-8"))
    return data["query"]


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: python _mcp_query.py b4_c1 [b4_c2 ...]")
    for name in sys.argv[1:]:
        sql = load_query(name)
        out = BASE / "_mcp_single.json"
        out.write_text(
            json.dumps({"project_id": PROJECT, "query": sql, "chunk": name}, ensure_ascii=False),
            encoding="utf-8",
        )
        print(name, len(sql), out)


if __name__ == "__main__":
    main()
