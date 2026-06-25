"""Emit chunk SQL as JSON for MCP batch apply. Usage: python _apply_chunks_runner.py b2_c1"""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent / "_chunks_all"
PROJECT = "erwpykvdhqckdmtfjizw"

def main() -> None:
    name = sys.argv[1] if len(sys.argv) > 1 else ""
    if not name.endswith(".sql"):
        name += ".sql"
    sql = (BASE / name).read_text(encoding="utf-8")
    out = Path(__file__).resolve().parent / "_next_chunk.json"
    out.write_text(
        json.dumps({"project_id": PROJECT, "query": sql, "chunk": name}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(name, len(sql))

if __name__ == "__main__":
    main()
