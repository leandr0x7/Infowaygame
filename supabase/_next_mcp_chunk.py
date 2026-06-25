"""Stage next remaining chunk for MCP apply loop."""
from __future__ import annotations

import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
REMAINING = BASE / "_remaining.json"
PAYLOADS = BASE / "_mcp_payloads"
RESULTS = BASE / "_chunk_apply_log.json"
OUT = BASE / "_next_mcp.json"


def main() -> int:
    remaining = json.loads(REMAINING.read_text(encoding="utf-8"))
    done_ok = set()
    if RESULTS.exists():
        for row in json.loads(RESULTS.read_text(encoding="utf-8")):
            if row.get("status") == "success":
                done_ok.add(row["name"])

    todo = [name for name in remaining if name not in done_ok]
    if not todo:
        print("ALL_DONE")
        return 0

    name = todo[0]
    data = json.loads((PAYLOADS / f"{name}.json").read_text(encoding="utf-8"))
    OUT.write_text(
        json.dumps(
            {"name": name, "project_id": data["project_id"], "query": data["query"]},
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(name, len(data["query"]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
