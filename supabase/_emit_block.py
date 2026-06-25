"""Execute seed block N via MCP execute_sql by loading exact JSON payload."""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
SOURCES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]


def load(n: int) -> dict[str, str]:
    data = json.loads((BASE / SOURCES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    n = int(sys.argv[1])
    payload = load(n)
    # Emit compact JSON for agent MCP bridge (stdout UTF-8)
    sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
