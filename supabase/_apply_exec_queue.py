"""Print next exec-queue chunk name for MCP apply loop."""
from __future__ import annotations

import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
QUEUE = BASE / "_exec_queue"
LOG = BASE / "_chunk_apply_log.json"


def done_ok() -> set[str]:
    if not LOG.exists():
        return set()
    return {
        r["name"]
        for r in json.loads(LOG.read_text(encoding="utf-8"))
        if r.get("status") == "success"
    }


def main() -> None:
    done = done_ok()
    for path in sorted(QUEUE.glob("*.json")):
        name = path.stem
        if name in done:
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        (BASE / "_next_mcp.json").write_text(
            json.dumps(
                {
                    "name": name,
                    "project_id": data["project_id"],
                    "query": data["query"],
                },
                ensure_ascii=False,
            ),
            encoding="utf-8",
        )
        print(name, len(data["query"]))
        return
    print("ALL_DONE")


if __name__ == "__main__":
    main()
