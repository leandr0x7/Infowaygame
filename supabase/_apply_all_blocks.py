"""Apply all 7 seed blocks: load JSON, log status. Agent calls execute_sql per block."""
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
LOG = BASE / "_mcp_apply_log.json"


def load(n: int) -> dict[str, str]:
    data = json.loads((BASE / SOURCES[n - 1]).read_text(encoding="utf-8"))
    return {"project_id": data["project_id"], "query": data["query"]}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: _apply_all_blocks.py <1-7|prepare|verify>")
    arg = sys.argv[1]
    if arg == "prepare":
        for i in range(1, 8):
            p = load(i)
            (BASE / f"_mcp_payload_block{i}.json").write_text(
                json.dumps(p, ensure_ascii=False), encoding="utf-8"
            )
            print(f"prepared block{i} ({len(p['query'])} chars)")
        return
    if arg == "verify":
        q = """
SELECT (SELECT count(*) FROM trilhas WHERE ativo=true) AS trilhas,
(SELECT count(*) FROM modulos) AS modulos,
(SELECT count(*) FROM licoes) AS licoes,
(SELECT count(*) FROM quizzes) AS quizzes,
(SELECT count(*) FROM questoes) AS questoes,
(SELECT count(*) FROM alternativas) AS alternativas;
""".strip()
        print(json.dumps({"project_id": "erwpykvdhqckdmtfjizw", "query": q}))
        return
    n = int(arg)
    p = load(n)
    sys.stdout.buffer.write(json.dumps(p, ensure_ascii=False).encode("utf-8"))


if __name__ == "__main__":
    main()
