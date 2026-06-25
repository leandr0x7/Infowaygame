"""Load MCP execute_sql args from source JSON files for agent-side invocation."""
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


def load_block(n: int) -> dict[str, str]:
    data = json.loads((BASE / SOURCES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: _apply_via_mcp.py <1-7|all>")
    arg = sys.argv[1]
    if arg == "all":
        for i in range(1, 8):
            payload = load_block(i)
            (BASE / f"_invoke_block{i}.json").write_text(
                json.dumps(payload, ensure_ascii=False), encoding="utf-8"
            )
            print(f"block{i}: ok ({len(payload['query'])} chars)")
        return
    n = int(arg)
    payload = load_block(n)
    sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
