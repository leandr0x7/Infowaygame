"""Write block N MCP payload to _block_payload_out.json (UTF-8, no BOM)."""
import json
import sys
from pathlib import Path

FILES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]

def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python _write_block_out.py <1-7>")
    idx = int(sys.argv[1]) - 1
    base = Path(__file__).resolve().parent
    data = json.loads((base / FILES[idx]).read_text(encoding="utf-8"))
    out = base / "_block_payload_out.json"
    out.write_text(
        json.dumps({"project_id": data["project_id"], "query": data["query"]}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(out, len(data["query"]))

if __name__ == "__main__":
    main()
