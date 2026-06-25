"""Print MCP execute_sql arguments for a seed block (1-7)."""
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
        raise SystemExit("Usage: python _run_mcp_block.py <1-7>")
    idx = int(sys.argv[1]) - 1
    if idx < 0 or idx >= len(FILES):
        raise SystemExit("Block must be between 1 and 7")
    path = Path(__file__).with_name(FILES[idx])
    data = json.loads(path.read_text(encoding="utf-8"))
    out = Path(__file__).with_name(f"_mcp_exec_{idx + 1}.json")
    out.write_text(
        json.dumps({"project_id": data["project_id"], "query": data["query"]}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(out)

if __name__ == "__main__":
    main()
