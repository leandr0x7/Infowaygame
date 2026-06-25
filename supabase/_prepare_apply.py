"""Apply all trilha seed blocks by printing MCP-ready payloads for verification."""
from __future__ import annotations

import json
import pathlib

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

for name in BLOCKS:
    payload = json.loads((BASE / f"_mcp_call_{name}.json").read_text(encoding="utf-8"))
    assert payload["project_id"] == PROJECT_ID
    out = BASE / f"_apply_{name}.sql"
    out.write_text(payload["query"], encoding="utf-8")
    print(f"wrote {out.name} ({len(payload['query'])} chars)")
