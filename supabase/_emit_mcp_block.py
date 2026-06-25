"""Apply seed SQL blocks via Supabase MCP execute_sql payloads."""
from __future__ import annotations

import json
import pathlib
import sys

BASE = pathlib.Path(__file__).parent
BLOCKS = [
    "trilha1_ipd",
    "trilha2_windows",
    "trilha3_seguranca",
    "trilha4_word",
    "trilha5_excel",
    "trilha6_ppt",
    "trilha7_workspace",
]


def load_call(name: str) -> dict:
    return json.loads((BASE / f"_mcp_call_{name}.json").read_text(encoding="utf-8"))


def main() -> None:
    if len(sys.argv) < 2:
        print("usage: _emit_mcp_block.py <block_name>")
        raise SystemExit(1)
    name = sys.argv[1]
    payload = load_call(name)
    sys.stdout.reconfigure(encoding="utf-8")
    json.dump(payload, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
