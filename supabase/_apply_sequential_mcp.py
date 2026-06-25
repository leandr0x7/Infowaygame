"""Load seed block JSON and print MCP execute_sql arguments to stdout (UTF-8)."""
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
        raise SystemExit("Usage: python _apply_sequential_mcp.py <1-7|verify>")
    base = Path(__file__).resolve().parent
    arg = sys.argv[1]
    if arg == "verify":
        payload = {
            "project_id": "erwpykvdhqckdmtfjizw",
            "query": (
                "SELECT (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas, "
                "(SELECT count(*) FROM modulos) AS modulos, "
                "(SELECT count(*) FROM licoes) AS licoes, "
                "(SELECT count(*) FROM quizzes) AS quizzes, "
                "(SELECT count(*) FROM questoes) AS questoes, "
                "(SELECT count(*) FROM alternativas) AS alternativas;"
            ),
        }
    else:
        idx = int(arg) - 1
        if idx < 0 or idx >= len(FILES):
            raise SystemExit("Block must be 1-7 or verify")
        data = json.loads((base / FILES[idx]).read_text(encoding="utf-8"))
        payload = {"project_id": data["project_id"], "query": data["query"]}
    sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))

if __name__ == "__main__":
    main()
