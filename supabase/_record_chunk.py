"""Record MCP chunk apply result."""
from __future__ import annotations

import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
RESULTS = BASE / "_chunk_apply_log.json"


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit("Usage: _record_chunk.py <name> success|error [message]")
    name, status = sys.argv[1], sys.argv[2]
    err = sys.argv[3] if len(sys.argv) > 3 else ""
    rows = []
    if RESULTS.exists():
        rows = json.loads(RESULTS.read_text(encoding="utf-8"))
    rows = [r for r in rows if r.get("name") != name]
    rows.append({"name": name, "status": status, "error": err[:500] if err else None})
    RESULTS.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print("recorded", name, status)


if __name__ == "__main__":
    main()
