import json
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
FILES = [
    "_mcp_call_trilha1_ipd.json",
    "_mcp_call_trilha2_windows.json",
    "_mcp_call_trilha3_seguranca.json",
    "_mcp_call_trilha4_word.json",
    "_mcp_call_trilha5_excel.json",
    "_mcp_call_trilha6_ppt.json",
    "_mcp_call_trilha7_workspace.json",
]

VERIFY = """
SELECT
  (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas,
  (SELECT count(*) FROM modulos) AS modulos,
  (SELECT count(*) FROM licoes) AS licoes,
  (SELECT count(*) FROM quizzes) AS quizzes,
  (SELECT count(*) FROM questoes) AS questoes,
  (SELECT count(*) FROM alternativas) AS alternativas;
""".strip()


def load(n: int) -> dict[str, str]:
    data = json.loads((BASE / FILES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: _print_mcp_block.py <1-7|verify>")
    arg = sys.argv[1]
    if arg == "verify":
        payload = {"project_id": "erwpykvdhqckdmtfjizw", "query": VERIFY}
    else:
        payload = load(int(arg))
    sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
