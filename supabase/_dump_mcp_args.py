"""Load MCP execute_sql args for a seed block (1-7)."""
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
    n = int(sys.argv[1])
    path = Path(__file__).with_name(FILES[n - 1])
    data = json.loads(path.read_text(encoding="utf-8"))
    sys.stdout.buffer.write(
        json.dumps(
            {"project_id": data["project_id"], "query": data["query"]},
            ensure_ascii=False,
        ).encode("utf-8")
    )

if __name__ == "__main__":
    main()
