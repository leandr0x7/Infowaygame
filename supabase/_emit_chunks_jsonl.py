"""Apply all SQL chunks via Supabase MCP by emitting JSON lines for an external driver."""
from __future__ import annotations

import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
CHUNKS = BASE / "_chunks_all"
MANIFEST = BASE / "_chunks_manifest.json"
PROJECT = "erwpykvdhqckdmtfjizw"


def main() -> None:
    start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 999
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    subset = manifest[start : start + limit]
    for item in subset:
        sql = (CHUNKS / item["file"]).read_text(encoding="utf-8")
        payload = {"project_id": PROJECT, "query": sql, "meta": item}
        sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))
        sys.stdout.buffer.write(b"\n")


if __name__ == "__main__":
    main()
