"""Helper: load SQL block payloads for MCP execute_sql."""
from __future__ import annotations

import json
import pathlib
import sys

BASE = pathlib.Path(__file__).parent
PROJECT_ID = "erwpykvdhqckdmtfjizw"

BLOCKS = [
    "trilha1_ipd",
    "trilha2_windows",
    "trilha3_seguranca",
    "trilha4_word",
    "trilha5_excel",
    "trilha6_ppt",
    "trilha7_workspace",
]


def load_block(name: str) -> dict:
    payload_path = BASE / f"_payload_{name}.json"
    return json.loads(payload_path.read_text(encoding="utf-8"))


def main() -> None:
    if len(sys.argv) < 2:
        print("usage: _apply_blocks.py <block_name|all|list>")
        raise SystemExit(1)

    cmd = sys.argv[1]
    if cmd == "list":
        for name in BLOCKS:
            q = load_block(name)["query"]
            print(f"{name}\t{len(q)}")
        return

    names = BLOCKS if cmd == "all" else [cmd]
    for name in names:
        payload = load_block(name)
        assert payload["project_id"] == PROJECT_ID
        out = BASE / f"_mcp_args_{name}.json"
        out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        print(f"ok {name} -> {out.name} ({len(payload['query'])} chars)")


if __name__ == "__main__":
    main()
